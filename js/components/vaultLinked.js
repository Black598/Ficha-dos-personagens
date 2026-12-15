import { useEffect, useMemo, useState } from 'react';

// Cofre + herois vinculados: entrada virtual lida ao vivo da mesa
// de origem, sem duplicar personagem no banco nem quebrar o vinculo.
// users/{uid}/characters segue sendo o cofre de verdade.

const slugify = (value) => String(value || 'personagem')
    .normalize('NFD').toLowerCase().split('')
    .filter((ch) => (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')
        || ch === ' ' || ch === '-')
    .join('').trim().split(' ').filter(Boolean).join('-') || 'personagem';

export const vaultLinkedId = (characterName, campaignId) =>
    slugify(characterName) + '-' + slugify(campaignId).slice(0, 8);

export function stripVaultMeta(char) {
    const { id, vault, sourceCampaignId, sourceCampaignName,
        sourceCharacterName, linkedToCampaign, virtualLinked, copiedAt,
        ...rest } = char || {};
    return rest;
}

export function vaultSourceLabel(char, campaigns) {
    if (char == null || char.sourceCampaignId == null) return '';
    if (char.sourceCampaignName) return char.sourceCampaignName;
    const found = (campaigns || []).find((c) => c &&
        (c.id === char.sourceCampaignId || c.campaignId === char.sourceCampaignId));
    return found ? (found.name || found.campaignName || found.label || '') : '';
}

function normalizeLinks(list) {
    const seen = new Set();
    return (Array.isArray(list) ? list : []).filter((link) => {
        if (link == null || link.campaignId == null) return false;
        if (link.characterName == null) return false;
        const key = link.campaignId + '/' + link.characterName;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

export function useVaultCharacters(db, user, myCharactersProp, enabled) {
    const uid = user && user.uid;
    const isGuest = uid == null || uid === 'guest';
    const active = enabled === undefined ? true : enabled;
    const [vaultDocs, setVaultDocs] = useState([]);
    const [linkedDocs, setLinkedDocs] = useState([]);
    const [profileLinks, setProfileLinks] = useState(null);
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (active === false || db == null || isGuest) {
            setVaultDocs([]);
            setLoaded(active === false ? false : true);
            return undefined;
        }
        const unsub = db.collection('users').doc(uid)
            .collection('characters').onSnapshot((snap) => {
                setVaultDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
                setError(''); setLoaded(true);
            }, (err) => { setError(err.message); setLoaded(true); });
        return unsub;
    }, [db, uid, isGuest, active]);

    useEffect(() => {
        if (active === false || myCharactersProp !== undefined) return undefined;
        if (db == null || isGuest) return undefined;
        const unsub = db.collection('users').doc(uid).onSnapshot((snap) => {
            setProfileLinks(snap.exists ? (snap.data().myCharacters || []) : []);
        }, () => setProfileLinks([]));
        return unsub;
    }, [db, uid, isGuest, active, myCharactersProp === undefined]);

    const links = useMemo(() => normalizeLinks(
        myCharactersProp !== undefined ? myCharactersProp : (profileLinks || [])
    ), [myCharactersProp, profileLinks]);
    const linksKey = links.map((l) => l.campaignId + '/' + l.characterName).join(';');

    useEffect(() => {
        if (active === false || db == null || isGuest || links.length === 0) {
            setLinkedDocs([]); return undefined;
        }
        let cancelled = false;
        Promise.all(links.map(async (link) => {
            try {
                const charsCol = db.collection('artifacts').doc(link.campaignId).collection('public').doc('data').collection('characters'); const snap = await charsCol.doc(link.characterName).get(); let data = snap.exists ? snap.data() || {} : null; if (data === null) { const all = await charsCol.get(); const wanted = link.characterName.toLowerCase(); const found = all.docs.find((d) => d.id.toLowerCase() === wanted || (((d.data() || {}).name || '').toLowerCase() === wanted)); if (!found) return null; data = found.data() || {}; }
                return { ...data, id: vaultLinkedId(link.characterName, link.campaignId),
                    name: data.name || link.characterName, ownerUid: uid, vault: true,
                    virtualLinked: true, linkedToCampaign: true,
                    sourceCampaignId: link.campaignId,
                    sourceCampaignName: link.campaignName || '',
                    sourceCharacterName: link.characterName };
            } catch (err) { return null; }
        })).then((rows) => {
            if (cancelled === false) setLinkedDocs(rows.filter(Boolean));
        });
        return () => { cancelled = true; };
    }, [db, uid, isGuest, active, linksKey]);

    const characters = useMemo(() => {
        const linkedIds = new Set(linkedDocs.map((c) => c.id));
        const linkedKeys = new Set(linkedDocs.map((c) =>
            c.sourceCampaignId + '/' + (c.sourceCharacterName || c.name)));
        const onlyVault = vaultDocs.filter((c) =>
            linkedIds.has(c.id) === false &&
            (c.sourceCampaignId == null ||
                linkedKeys.has(c.sourceCampaignId + '/' + c.name) === false));
        return [...linkedDocs, ...onlyVault];
    }, [vaultDocs, linkedDocs]);

    return { characters, vaultDocs, linkedDocs, loaded, error, links };
}
