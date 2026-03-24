import React, { useState } from 'react';
import Alert from '../common/Alert';

const CommentForm = ({ onSubmit, error }) => {
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!comment.trim()) {
      return;
    }
    
    setSubmitting(true);
    await onSubmit(comment);
    setComment('');
    setSubmitting(false);
  };
  
  return (
    <div className="comment-form">
      <h3>Leave a Comment</h3>
      
      {error && <Alert type="error" message={error} />}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your comment here..."
            rows="3"
            required
          />
        </div>
        
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          {submitting ? 'Posting...' : 'Post Comment'}
        </button>
      </form>
    </div>
  );
};

export default CommentForm;