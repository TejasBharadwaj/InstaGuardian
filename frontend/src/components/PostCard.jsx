import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'

const PostCard = ({ post, onUpdate }) => {
  const { user: currentUser } = useAuth()
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [showComments, setShowComments] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isLiked, setIsLiked] = useState(post.is_liked || false)
  const [likesCount, setLikesCount] = useState(post.likes_count || 0)

  useEffect(() => {
    if (showComments) {
      fetchComments()
    }
  }, [showComments, post.id])

  const fetchComments = async () => {
    try {
      const response = await axios.get(`/api/comments/?post_id=${post.id}`)
      setComments(response.data.results || response.data)
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setLoading(true)
    try {
      const response = await axios.post('/api/comments/create/', {
        text: newComment,
        post: post.id
      })

      if (response.data.toxicity_analysis) {
        const analysis = response.data.toxicity_analysis
        if (analysis.is_toxic) {
          alert(
            `Warning: Your comment was flagged as ${analysis.severity} toxicity. ` +
            `Your harassment strike count has been incremented.`
          )
        }
      }

      setNewComment('')
      fetchComments()
      if (onUpdate) onUpdate()
    } catch (error) {
      if (error.response?.status === 403) {
        alert('You cannot comment due to excessive harassment strikes.')
      } else {
        alert('Error posting comment: ' + (error.response?.data?.error || 'Unknown error'))
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return
    }

    try {
      await axios.delete(`/api/comments/${commentId}/delete/`)
      fetchComments()
      if (onUpdate) onUpdate()
    } catch (error) {
      alert('Error deleting comment')
    }
  }

  const handleReportComment = async (commentId) => {
    const reason = prompt('Please provide a reason for reporting this comment:')
    if (!reason) return

    try {
      await axios.post('/api/comments/report/', {
        comment: commentId,
        reason: reason
      })
      alert('Comment reported successfully')
    } catch (error) {
      alert('Error reporting comment: ' + (error.response?.data?.error || 'Unknown error'))
    }
  }

  const handleLike = async () => {
    try {
      if (isLiked) {
        await axios.delete(`/api/posts/${post.id}/like/`)
        setIsLiked(false)
        setLikesCount(prev => Math.max(0, prev - 1))
      } else {
        await axios.post(`/api/posts/${post.id}/like/`)
        setIsLiked(true)
        setLikesCount(prev => prev + 1)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const handleShare = async () => {
    const postUrl = `${window.location.origin}/feed#post-${post.id}`
    try {
      await navigator.clipboard.writeText(postUrl)
      // Show toast notification
      const toast = document.createElement('div')
      toast.className = 'fixed top-20 right-4 bg-gray-800 dark:bg-gray-700 text-white px-4 py-2 rounded-md shadow-lg z-50'
      toast.textContent = 'Post link copied!'
      document.body.appendChild(toast)
      setTimeout(() => {
        document.body.removeChild(toast)
      }, 2000)
    } catch (error) {
      alert('Failed to copy link. Please copy manually: ' + postUrl)
    }
  }

  const handleCommentClick = () => {
    setShowComments(true)
    // Scroll to comment input after a brief delay
    setTimeout(() => {
      const commentInput = document.querySelector(`#comment-input-${post.id}`)
      if (commentInput) {
        commentInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
        commentInput.focus()
      }
    }, 100)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden" id={`post-${post.id}`}>
      {/* Post Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <Link to={`/profile/${post.user.id}`}>
            {post.user.profile_picture ? (
              <img
                src={post.user.profile_picture}
                alt={post.user.username}
                className="w-10 h-10 rounded-full object-cover cursor-pointer"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 cursor-pointer">
                {post.user.username[0].toUpperCase()}
              </div>
            )}
          </Link>
          <div>
            <Link
              to={`/profile/${post.user.id}`}
              className="font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
            >
              {post.user.username}
            </Link>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {new Date(post.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Post Image */}
      <div className="w-full">
        <img
          src={post.image}
          alt={post.caption || 'Post image'}
          className="w-full object-cover"
        />
      </div>

      {/* Action Buttons */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleLike}
            className="focus:outline-none"
            aria-label={isLiked ? 'Unlike' : 'Like'}
          >
            {isLiked ? (
              <span className="text-2xl">❤️</span>
            ) : (
              <span className="text-2xl">♡</span>
            )}
          </button>
          <button
            onClick={handleCommentClick}
            className="focus:outline-none"
            aria-label="Comment"
          >
            <span className="text-2xl">💬</span>
          </button>
          <button
            onClick={handleShare}
            className="focus:outline-none"
            aria-label="Share"
          >
            <span className="text-2xl">📤</span>
          </button>
        </div>
        {likesCount > 0 && (
          <div className="mt-2">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              {likesCount} {likesCount === 1 ? 'like' : 'likes'}
            </p>
          </div>
        )}
      </div>

      {/* Post Caption */}
      {post.caption && (
        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
          <p className="text-gray-900 dark:text-white">
            <span className="font-semibold">{post.user.username}</span> {post.caption}
          </p>
        </div>
      )}

      {/* Comments Section */}
      <div className="p-4">
        <button
          onClick={() => setShowComments(!showComments)}
          className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-medium mb-4"
        >
          {showComments ? 'Hide' : 'Show'} Comments ({post.comment_count || 0})
        </button>

        {showComments && (
          <div className="space-y-3 mb-4">
            {comments.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No comments yet</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex items-start space-x-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-sm text-gray-900 dark:text-white">{comment.user.username}</span>
                      {comment.is_toxic && (
                        <span className={`text-xs px-2 py-1 rounded ${
                          comment.severity === 'HIGH' ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200' :
                          comment.severity === 'MEDIUM' ? 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200' :
                          'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                        }`}>
                          {comment.severity} TOXIC
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{comment.text}</p>
                  </div>
                  <div className="flex space-x-2">
                    {comment.user.id === currentUser?.id && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs"
                      >
                        Delete
                      </button>
                    )}
                    {comment.user.id !== currentUser?.id && (
                      <button
                        onClick={() => handleReportComment(comment.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs"
                      >
                        Report
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Comment Input */}
        {currentUser?.can_comment !== false && (
          <form onSubmit={handleCommentSubmit} className="flex space-x-2" id={`comment-input-${post.id}`}>
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
            />
            <button
              type="submit"
              disabled={loading || !newComment.trim()}
              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
            >
              {loading ? 'Posting...' : 'Post'}
            </button>
          </form>
        )}
        {currentUser?.can_comment === false && (
          <p className="text-red-600 dark:text-red-400 text-sm font-semibold">
            You cannot comment due to excessive harassment strikes.
          </p>
        )}
      </div>
    </div>
  )
}

export default PostCard

