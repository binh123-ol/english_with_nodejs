import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from '../api/axios'
import { BookOpen, Clock, Award, ChevronRight, Target, Sparkles, Star } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const LEVEL_MAPPING = {
  0: 'Beginner',
  1: 'Elementary',
  2: 'Intermediate',
  3: 'Upper-Intermediate',
  4: 'Advanced',
  5: 'Expert'
};

const formatLevel = (level) => {
  if (level === null || level === undefined) return 'N/A';
  if (typeof level === 'string' && isNaN(Number(level))) return level;
  return LEVEL_MAPPING[Number(level)] || level;
};

export default function ExamList() {
  const [exams, setExams] = useState([])
  const [recommendedExams, setRecommendedExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const { user } = useAuth()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    await Promise.all([fetchExams(), fetchRecommendedExams()])
    setLoading(false)
  }

  const fetchRecommendedExams = async () => {
    if (!user?.userId) return
    try {
      const response = await axios.get(`/exams/users/${user.userId}/recommended`)
      setRecommendedExams(response.data || [])
    } catch (error) {
      console.error('Error fetching recommended exams:', error)
    }
  }

  const fetchExams = async () => {
    try {
      const response = await axios.get('/exams')
      setExams(response.data)
    } catch (error) {
      console.error('Error fetching exams:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredExams = filter === 'all' 
    ? exams 
    : exams.filter(exam => exam.examType === filter)

  if (loading) {
    return <div className="text-center py-12">Loading exams...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Available Exams</h1>
          <p className="text-gray-600 mt-2">Choose an exam to start practicing</p>
        </div>
      </div>

      {/* Recommended Section */}
      {recommendedExams.length > 0 && filter === 'all' && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-indigo-600">
            <Sparkles className="w-5 h-5" />
            <h2 className="text-xl font-bold">Dành riêng cho mục tiêu {user?.levelTarget || 'của bạn'}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedExams.map((exam) => (
              <Link
                key={`rec-${exam.examId}`}
                to={`/dashboard/exams/${exam.examId}`}
                className="card border-2 border-indigo-100 bg-gradient-to-br from-white to-indigo-50 hover:shadow-lg transition-all relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 p-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-6 h-6 text-indigo-600" />
                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded uppercase">
                      {exam.examType}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">{exam.title}</h3>

                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{exam.durationMinutes} minutes</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4" />
                      <span className="font-medium text-indigo-600">{formatLevel(exam.level)}</span>
                    </div>
                  </div>
                  
                    <div className="flex items-center space-x-2 bg-white/50 p-2 rounded-lg border border-indigo-100">
                      <Target className="w-4 h-4 text-indigo-500" />
                      <span className="text-xs font-semibold text-indigo-700">Mục tiêu: {formatLevel(exam.target)}</span>
                    </div>
                  
                  <div className="flex items-center justify-between font-medium">
                    <span>Total Score</span>
                    <span className="text-gray-900">{exam.totalScore}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-indigo-100">
                  <button className="bg-indigo-600 text-white w-full py-2 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-md">
                    Bắt đầu thi ngay
                  </button>
                </div>
              </Link>
            ))}
          </div>
          <div className="border-b-2 border-gray-100 pt-4 mb-4"></div>
        </div>
      )}

      <div className="flex space-x-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('IELTS')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'IELTS'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          IELTS
        </button>
        <button
          onClick={() => setFilter('TOEFL')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'TOEFL'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          TOEFL
        </button>
      </div>

      {filteredExams.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No exams available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map((exam) => (
            <Link
              key={exam.examId}
              to={`/dashboard/exams/${exam.examId}`}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-6 h-6 text-primary-600" />
                  <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded">
                    {exam.examType}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{exam.title}</h3>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>{exam.durationMinutes} minutes</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4" />
                  <span>Level: {formatLevel(exam.level)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">Total Score: {exam.totalScore}</span>
                </div>
                  <div className="flex items-center space-x-2 mt-2 pt-2 border-t border-gray-50">
                    <Target className="w-4 h-4 text-primary-500" />
                    <span className="text-xs font-medium text-primary-700">
                      Target: {formatLevel(exam.target)}
                    </span>
                  </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <button className="btn btn-primary w-full">
                  Start Exam
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
