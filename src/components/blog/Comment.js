import React from 'react';
import formatDate from '../../utils/formatDate';

const Comment = ({ comment }) => {
  const formattedDate = comment.createdAt ? formatDate(comment.createdAt.toDate()) : 'Unknown date';
  
  return (
    <div className="comment">
      <div className="comment-meta">
        <span className="comment-author">{comment.authorName || 'Anonymous'}</span>
        <span className="comment-date">{formattedDate}</span>
      </div>
      <div className="comment-content" style={{ whiteSpace: 'pre-line' }}>
        {comment.content}
      </div>
    </div>
  );
};

export default Comment;