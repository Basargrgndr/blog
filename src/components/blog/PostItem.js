import React from 'react';
import { Link } from 'react-router-dom';
import formatDate from '../../utils/formatDate';

const PostItem = ({ post }) => {
  // Extract post data
  const { id, title, content, imageUrl, authorName, createdAt } = post;
  
  // Create a preview of the content (limit to 150 characters)
  const contentPreview = content && content.length > 150 
    ? `${content.substring(0, 150)}...` 
    : content;
  
  // Format the date
  const formattedDate = createdAt ? formatDate(createdAt.toDate()) : 'Unknown date';
  
  return (
    <div className="card mb-4 shadow-sm">
      {imageUrl && (
        <img 
          src={imageUrl} 
          className="card-img-top" 
          alt={title}
          style={{ height: '200px', objectFit: 'cover' }}
        />
      )}
      
      <div className="card-body">
        <h5 className="card-title">
          <Link to={`/post/${id}`} className="text-decoration-none text-dark">
            {title}
          </Link>
        </h5>
        
        <div className="card-subtitle mb-2 text-muted small">
          <span className="me-2">By {authorName || 'Anonymous'}</span>
          <span>{formattedDate}</span>
        </div>
        
        <p className="card-text">
          {contentPreview}
        </p>
        
        <Link to={`/post/${id}`} className="btn btn-primary">
          Read More
        </Link>
      </div>
    </div>
  );
};

export default PostItem;