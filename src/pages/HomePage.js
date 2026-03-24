import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import PostList from '../components/blog/PostList';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';
import initializeReactionsForPosts from '../utils/initializeReactions';

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [initializing, setInitializing] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const postsQuery = query(
          collection(db, 'posts'),
          orderBy('createdAt', 'desc')
        );
        
        const querySnapshot = await getDocs(postsQuery);
        const postsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setPosts(postsData);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching posts:', err);
        setError('Could not load posts. Please try again later.');
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const handleInitializeReactions = async () => {
    try {
      setInitializing(true);
      await initializeReactionsForPosts();
      alert('Reactions initialized for all posts!');
      
      // Refresh the posts list to see the updated data
      const postsQuery = query(
        collection(db, 'posts'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(postsQuery);
      const postsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setPosts(postsData);
    } catch (error) {
      console.error('Error initializing reactions:', error);
      alert('Error initializing reactions: ' + error.message);
    } finally {
      setInitializing(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <h1>Latest Blog Posts</h1>
            <div>
              {currentUser && (
                <>
                  <Link to="/create-post" className="btn btn-success me-2">
                    <i className="bi bi-plus-circle me-2"></i>
                    Create Post
                  </Link>
                  {/* Only show this to admins - you might want to add an isAdmin check */}
                  {currentUser && (
                    <button 
                      className="btn btn-secondary" 
                      onClick={handleInitializeReactions}
                      disabled={initializing}
                    >
                      {initializing ? 'Initializing...' : 'Initialize Reactions'}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center my-5">
          <p className="lead">No posts yet.</p>
          {currentUser ? (
            <Link to="/create-post" className="btn btn-primary">
              Create Your First Post
            </Link>
          ) : (
            <p>
              <Link to="/login">Login</Link> or <Link to="/signup">Sign Up</Link> to create a post!
            </p>
          )}
        </div>
      ) : (
        <div className="row">
          {posts.map(post => (
            <div key={post.id} className="col-md-6 col-lg-4 mb-4">
              <PostList posts={[post]} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;