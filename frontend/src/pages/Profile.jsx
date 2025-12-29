import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'
import { useAuth } from '../contexts/AuthContext'
import PostCard from '../components/PostCard'

const Profile = () => {
  const { userId } = useParams()
  const { user: currentUser } = useAuth()
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const targetUserId = userId || currentUser?.id

  useEffect(() => {
    if (targetUserId) {
      fetchUserProfile()
      fetchUserPosts()
    }
  }, [targetUserId])

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`/api/auth/users/${targetUserId}/`)
      setUser(response.data)
    } catch (error) {
      console.error('Error fetching user profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserPosts = async () => {
    try {
      const response = await axios.get(`/api/posts/user/${targetUserId}/`)
      setPosts(response.data.results || response.data)
    } catch (error) {
      console.error('Error fetching user posts:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="text-center py-12">
          <div className="text-xl text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="text-center py-12">
          <div className="text-xl text-red-500 dark:text-red-400">User not found</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <div className="flex items-center space-x-6">
            {user.profile_picture ? (
              <img
                src={user.profile_picture}
                alt={user.username}
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center text-3xl font-bold text-gray-600">
                {user.username[0].toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
              {user.bio && <p className="text-gray-600 dark:text-gray-300 mt-2">{user.bio}</p>}
              <div className="mt-4 space-y-1">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Harassment Strikes: <span className="font-semibold">{user.harassment_strikes}/5</span>
                </p>
                {!user.can_comment && (
                  <p className="text-sm text-red-600 dark:text-red-400 font-semibold">
                    Commenting disabled due to excessive strikes
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Posts</h2>
        {posts.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="text-xl text-gray-500 dark:text-gray-400">No posts yet</div>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchUserPosts} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile

