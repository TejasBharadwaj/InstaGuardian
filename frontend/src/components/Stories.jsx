import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

const Stories = () => {
  const { user } = useAuth()
  const [stories, setStories] = useState([])
  const [selectedStory, setSelectedStory] = useState(null)

  useEffect(() => {
    fetchStories()
  }, [])

  const fetchStories = async () => {
    try {
      const response = await axios.get('/api/stories/')
      setStories(response.data.results || response.data)
    } catch (error) {
      console.error('Error fetching stories:', error)
    }
  }

  const handleStoryClick = (story) => {
    setSelectedStory(story)
  }

  const closeStoryModal = () => {
    setSelectedStory(null)
  }

  // Get unique users (one story per user, most recent)
  const uniqueUserStories = stories.reduce((acc, story) => {
    if (!acc[story.user.id] || new Date(story.created_at) > new Date(acc[story.user.id].created_at)) {
      acc[story.user.id] = story
    }
    return acc
  }, {})

  const userStoriesList = Object.values(uniqueUserStories)

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6 overflow-x-auto">
        <div className="flex space-x-4">
          {/* Your Story */}
          <div className="flex flex-col items-center cursor-pointer">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500 p-0.5 flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                {user?.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={user.username}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-2xl font-bold text-gray-600 dark:text-gray-300">
                    {user?.username[0]?.toUpperCase() || '+'}
                  </div>
                )}
              </div>
            </div>
            <span className="text-xs mt-1 text-gray-600 dark:text-gray-300 truncate max-w-[64px]">
              Your Story
            </span>
          </div>

          {/* Other Users' Stories */}
          {userStoriesList.map((story) => (
            <div
              key={story.id}
              onClick={() => handleStoryClick(story)}
              className="flex flex-col items-center cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500 p-0.5 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                  {story.user.profile_picture ? (
                    <img
                      src={story.user.profile_picture}
                      alt={story.user.username}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-2xl font-bold text-gray-600 dark:text-gray-300">
                      {story.user.username[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              <span className="text-xs mt-1 text-gray-600 dark:text-gray-300 truncate max-w-[64px]">
                {story.user.username}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Story Modal */}
      {selectedStory && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onClick={closeStoryModal}
        >
          <div className="relative max-w-md w-full mx-4">
            <button
              onClick={closeStoryModal}
              className="absolute top-4 right-4 text-white text-2xl z-10"
            >
              ×
            </button>
            <img
              src={selectedStory.image}
              alt={`Story by ${selectedStory.user.username}`}
              className="w-full h-auto rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute bottom-4 left-4 text-white">
              <Link
                to={`/profile/${selectedStory.user.id}`}
                className="font-semibold hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {selectedStory.user.username}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Stories

