import { useEffect, useState } from "react";
import { getDocs, query, where } from "firebase/firestore";
import { usersRef } from "../Utils/firebaseConfig";

const BATCH = 10; // Firestore limits how many values one "in" query may hold
const cache = new Map();

// Looks up names for user IDs. Returns { [userId]: name }.
const useUserNames = (userIds) => {
  const [names, setNames] = useState({});
  const key = [...new Set(userIds)].filter(Boolean).sort().join(",");

  useEffect(() => {
    if (!key) return undefined;
    let active = true;
    const ids = key.split(",");
    const missing = ids.filter((id) => !cache.has(id));
    const batches = [];
    for (let i = 0; i < missing.length; i += BATCH) {
      batches.push(missing.slice(i, i + BATCH));
    }

    Promise.all(
      batches.map((batch) => getDocs(query(usersRef, where("userId", "in", batch))))
    )
      .then((snapshots) =>
        snapshots.forEach((snapshot) =>
          snapshot.docs.forEach((doc) => {
            const { userId, name, email } = doc.data();
            cache.set(userId, name || email);
          })
        )
      )
      .catch((error) => console.error("Could not load names", error))
      .finally(() => {
        if (!active) return;
        setNames(
          Object.fromEntries(ids.map((id) => [id, cache.get(id) || "Unknown user"]))
        );
      });

    return () => {
      active = false;
    };
  }, [key]);

  return names;
};

export default useUserNames;
