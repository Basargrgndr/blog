import React, { useState, useEffect } from 'react';
import { doc, updateDoc, getDoc, setDoc, deleteDoc, collection, increment } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../components/auth/AuthContext';
import './PostReactions.css';

const PostReactions = ({ postId }) => {
  const [reactions, setReactions] = useState({
    like: { count: 0, active: false, icon: '👍', label: 'Like' },
    love: { count: 0, active: false, icon: '❤️', label: 'Love' },
    laugh: { count: 0, active: false, icon: '😄', label: 'Haha' },
    wow: { count: 0, active: false, icon: '😮', label: 'Wow' },
    sad: { count: 0, active: false, icon: '😢', label: 'Sad' }
  });
  const [loading, setLoading] = useState(true);
  const [userReaction, setUserReaction] = useState(null);
  const { currentUser } = useAuth();
  
  useEffect(() => {
    fetchReactions();
  }, [postId, currentUser]);
  
  const fetchReactions = async () => {
    try {
      setLoading(true);
      
      // Get the post document
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      
      if (postSnap.exists()) {
        const postData = postSnap.data();
        const reactionCounts = postData.reactionCounts || {};
        
        // Update reaction counts
        const updatedReactions = { ...reactions };
        Object.keys(updatedReactions).forEach(type => {
          updatedReactions[type].count = reactionCounts[type] || 0;
        });
        
        // Check if current user has reacted
        if (currentUser) {
          const userReactionRef = doc(db, 'posts', postId, 'reactions', currentUser.uid);
          const userReactionSnap = await getDoc(userReactionRef);
          
          if (userReactionSnap.exists()) {
            const userReactionData = userReactionSnap.data();
            setUserReaction(userReactionData.type);
            
            // Mark the user's reaction as active
            if (updatedReactions[userReactionData.type]) {
              updatedReactions[userReactionData.type].active = true;
            }
          }
        }
        
        setReactions(updatedReactions);
      }
    } catch (error) {
      console.error('Error fetching reactions:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleReaction = async (reactionType) => {
    if (!currentUser) {
      alert('Please log in to react to posts');
      return;
    }
    
    try {
      const postRef = doc(db, 'posts', postId);
      const userReactionRef = doc(db, 'posts', postId, 'reactions', currentUser.uid);
      
      // If clicking the same reaction type, remove it
      if (userReaction === reactionType) {
        // Remove the user's reaction document
        await deleteDoc(userReactionRef);
        
        // Decrement the reaction count
        await updateDoc(postRef, {
          [`reactionCounts.${reactionType}`]: increment(-1),
          totalReactions: increment(-1)
        });
        
        setUserReaction(null);
      } 
      // If changing reaction type
      else if (userReaction) {
        // Update the user's reaction
        await setDoc(userReactionRef, {
          type: reactionType,
          createdAt: new Date(),
          userName: currentUser.displayName || currentUser.email
        });
        
        // Update counts (decrement old, increment new)
        await updateDoc(postRef, {
          [`reactionCounts.${userReaction}`]: increment(-1),
          [`reactionCounts.${reactionType}`]: increment(1)
        });
        
        setUserReaction(reactionType);
      } 
      // If adding a new reaction
      else {
        // Add the user's reaction
        await setDoc(userReactionRef, {
          type: reactionType,
          createdAt: new Date(),
          userName: currentUser.displayName || currentUser.email
        });
        
        // Increment the reaction count
        await updateDoc(postRef, {
          [`reactionCounts.${reactionType}`]: increment(1),
          totalReactions: increment(1)
        });
        
        setUserReaction(reactionType);
      }
      
      // Refresh reactions
      fetchReactions();
      
    } catch (error) {
      console.error('Error updating reaction:', error);
    }
  };
  
  if (loading) {
    return <div className="reactions-loading">Loading reactions...</div>;
  }
  
  return (
    <div className="post-reactions">
      <div className="reactions-buttons">
        {Object.entries(reactions).map(([type, { count, active, icon, label }]) => (
          <button
            key={type}
            className={`reaction-btn ${active ? 'active' : ''}`}
            onClick={() => handleReaction(type)}
            title={label}
          >
            <span className="reaction-icon">{icon}</span>
            <span className="reaction-count">{count > 0 ? count : ''}</span>
          </button>
        ))}
      </div>
      
      <div className="reactions-summary">
        {Object.values(reactions).reduce((total, { count }) => total + count, 0)} reactions
      </div>
    </div>
  );
};

export default PostReactions;