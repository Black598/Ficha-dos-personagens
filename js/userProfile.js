import React from 'react';
const { useEffect } = React;

export function useUserProfile(user, db, setUserProfile) {
  useEffect(() => {
    if (!user || user.isAnonymous) {
      setUserProfile(null);
      return;
    }
    const unsub = db
      .collection('users')
      .doc(user.uid)
      .onSnapshot((doc) => {
        if (doc.exists) setUserProfile({ uid: user.uid, ...doc.data() });
        else
          setUserProfile({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            isGlobalMaster: false,
            campaigns: ['rpg-default'],
            myCharacters: [],
          });
      });
    return () => unsub();
  }, [user]);
}
