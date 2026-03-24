import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, deleteDoc, collection, query, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../components/auth/AuthContext';
import formatDate from '../utils/formatDate';
import Loader from '../components/common/Loader';
import Comment from '../components/blog/Comment';
import CommentForm from '../components/blog/CommentForm';
import PostReactions from '../components/blog/PostReactions'; // Import the PostReactions component

const PostPage = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentError, setCommentError] = useState('');
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);
  
  const fetchPost = async () => {
    try {
      const docRef = doc(db, 'posts', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setPost({ id: docSnap.id, ...docSnap.data() });
      } else {
        setError('Post not found');
      }
    } catch (err) {
      console.error('Error fetching post:', err);
      setError('Could not load post. Please try again later.');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchComments = async () => {
    try {
      const commentsQuery = query(
        collection(db, 'posts', id, 'comments'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(commentsQuery);
      const commentsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setComments(commentsData);
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  };
  
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }
    
    try {
      await deleteDoc(doc(db, 'posts', id));
      navigate('/');
    } catch (err) {
      console.error('Error deleting post:', err);
      alert('Failed to delete post. Please try again.');
    }
  };
  
  const handleCommentSubmit = async (commentContent) => {
    if (!currentUser) {
      setCommentError('You must be logged in to comment');
      return;
    }
    
    try {
      setCommentError('');
      const commentData = {
        content: commentContent,
        authorId: currentUser.uid,
        authorName: currentUser.displayName || currentUser.email,
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'posts', id, 'comments'), commentData);
      fetchComments(); // Refresh comments
    } catch (err) {
      console.error('Error adding comment:', err);
      setCommentError('Failed to add comment. Please try again.');
    }
  };
  
  if (loading) {
    return (
      <div className="container mt-4">
        <div className="d-flex justify-content-center my-5">
          <Loader />
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }
  
  const formattedDate = post.createdAt ? formatDate(post.createdAt.toDate()) : 'Unknown date';
  
  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <article className="card shadow mb-4">
            <div className="card-body">
              <h1 className="card-title mb-3">{post.title}</h1>
              
              <div className="card-subtitle mb-4 text-muted">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <span className="me-2">By {post.authorName || 'Anonymous'}</span>
                    <span>{formattedDate}</span>
                  </div>
                  {currentUser && currentUser.uid === post.authorId && (
                    <button 
                      onClick={handleDelete} 
                      className="btn btn-sm btn-outline-danger"
                    >
                      Delete Post
                    </button>
                  )}
                </div>
              </div>
              
              {post.imageUrl && (
                <img 
                  src={post.imageUrl} 
                  alt={post.title} 
                  className="img-fluid rounded mb-4"
                />
              )}
              
              <div className="card-text mb-4" style={{ whiteSpace: 'pre-line' }}>
                {post.content}
              </div>
              
              {/* Add the PostReactions component here */}
              <PostReactions postId={id} />
              
              <div className="mt-4">
                <button 
                  onClick={() => navigate('/')} 
                  className="btn btn-outline-primary"
                >
                  &larr; Back to Posts
                </button>
              </div>
            </div>
          </article>
          
          <section className="card shadow mb-4">
            <div className="card-header bg-light">
              <h2 className="h5 mb-0">Comments ({comments.length})</h2>
            </div>
            <div className="card-body">
              {currentUser ? (
                <CommentForm 
                  onSubmit={handleCommentSubmit} 
                  error={commentError} 
                />
              ) : (
                <div className="alert alert-info">
                  Please <a href="/login">log in</a> to leave a comment.
                </div>
              )}
              
              <div className="comments-list mt-4">
                {comments.length === 0 ? (
                  <p className="text-muted">No comments yet. Be the first to comment!</p>
                ) : (
                  comments.map(comment => (
                    <Comment key={comment.id} comment={comment} />
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PostPage;