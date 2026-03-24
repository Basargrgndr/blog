// src/utils/initializeReactions.js
import { db } from '../firebase/config';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

const initializeReactionsForPosts = async () => {
  try {
    console.log('Starting: Adding reaction fields to existing posts');
    
    // Get all posts
    const postsSnapshot = await getDocs(collection(db, 'posts'));
    
    // Loop through posts and update them
    for (const postDoc of postsSnapshot.docs) {
      // Skip posts that already have reactionCounts
      if (postDoc.data().reactionCounts) {
        console.log(`Skipping post ${postDoc.id}: already has reactions fields`);
        continue;
      }
      
      // Add reaction fields to the post
      await updateDoc(doc(db, 'posts', postDoc.id), {
        reactionCounts: {
          like: 0,
          love: 0,
          laugh: 0,
          wow: 0,
          sad: 0
        },
        totalReactions: 0
      });
      
      console.log(`Updated post ${postDoc.id} with reaction fields`);
    }
    
    console.log('Finished adding reaction fields to posts');
  } catch (error) {
    console.error('Error initializing reactions:', error);
  }
};

export default initializeReactionsForPosts;