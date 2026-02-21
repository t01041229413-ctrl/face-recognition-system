import { useState, useEffect, useRef } from 'react';
import CameraFeed from './components/CameraFeed';
import { registerUser, recognizeFace, fetchUsers } from './api';
import { dataURItoFile } from './utils';
import { UserPlus, ScanFace, Users, RefreshCw, X, Play, Square } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const [activeTab, setActiveTab] = useState('recognize');
  const [capturedImage, setCapturedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Real-time detection state
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);
  const [realTimeResult, setRealTimeResult] = useState(null);
  const cameraRef = useRef(null);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regImages, setRegImages] = useState([]);

  // Users list state
  const [usersList, setUsersList] = useState({});

  // Detection loop
  useEffect(() => {
    let interval;
    if (activeTab === 'recognize' && isAutoDetecting && !capturedImage) {
      interval = setInterval(async () => {
        if (!cameraRef.current) return;
        const imageSrc = cameraRef.current.getScreenshot();
        if (!imageSrc) return;

        try {
          const file = dataURItoFile(imageSrc, 'live.jpg');
          const res = await recognizeFace(file);
          setRealTimeResult(res.data);
        } catch (err) {
          console.error("Auto detect error:", err);
        }
      }, 600); // 600ms interval for balance between real-time and server load
    } else {
      setRealTimeResult(null);
    }
    return () => clearInterval(interval);
  }, [activeTab, isAutoDetecting, capturedImage]);

  const handleCapture = (imageSrc) => {
    setCapturedImage(imageSrc);
    setError(null);
    setResult(null);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setResult(null);
    setError(null);
  };

  const handleRecognize = async () => {
    if (!capturedImage) return;
    setIsLoading(true);
    setError(null);

    try {
      const file = dataURItoFile(capturedImage, 'capture.jpg');
      const res = await recognizeFace(file);
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || '인식 실패');
    } finally {
      setIsLoading(false);
    }
  };

  const startRegistration = () => {
    if (!capturedImage) return;
    // Add current image to registration list
    setRegImages([...regImages, capturedImage]);
    setCapturedImage(null); // Clear for next capture
  };

  const handleRegisterSubmit = async () => {
    if (!regName || regImages.length === 0) {
      setError("이름과 최소 한 장의 이미지를 제공해주세요.");
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const files = regImages.map((img, idx) => dataURItoFile(img, `reg_${idx}.jpg`));
      const res = await registerUser(regName, files);
      setResult({ message: `사용자 ${res.data.name}님이 ${res.data.face_count}장의 얼굴로 성공적으로 등록되었습니다.` });
      setRegName('');
      setRegImages([]);
    } catch (err) {
      setError(err.response?.data?.detail || '등록 실패');
    } finally {
      setIsLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await fetchUsers();
      setUsersList(data.users);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-4 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            얼굴 인식 시스템
          </h1>
          <nav className="flex space-x-2">
            <TabButton
              active={activeTab === 'recognize'}
              onClick={() => setActiveTab('recognize')}
              icon={<ScanFace size={18} />}
              label="인식"
            />
            <TabButton
              active={activeTab === 'register'}
              onClick={() => setActiveTab('register')}
              icon={<UserPlus size={18} />}
              label="등록"
            />
            <TabButton
              active={activeTab === 'users'}
              onClick={() => setActiveTab('users')}
              icon={<Users size={18} />}
              label="사용자 목록"
            />
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-4 md:p-8">
        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg mb-6 animate-pulse">
            오류: {typeof error === 'string' ? error : JSON.stringify(error)}
          </div>
        )}

        {/* Success / Result Message */}
        {result && (
          <div className={clsx(
            "p-4 rounded-lg mb-6 text-center text-lg font-medium",
            result.data ? "bg-green-500/20 text-green-300 border border-green-500/50" : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/50"
          )}>
            {result.message}
            {result.data && result.data.name && (
              <div className="text-2xl mt-2 font-bold text-white">
                식별됨: {result.data.name} ({(result.data.similarity * 100).toFixed(1)}%)
              </div>
            )}
          </div>
        )}

        {/* Recognize Tab */}
        {activeTab === 'recognize' && (
          <div className="flex flex-col items-center space-y-6">
            <div className="flex items-center gap-4 bg-gray-800 p-2 rounded-full px-6 border border-gray-700">
              <span className="text-sm font-medium text-gray-400">실시간 감지</span>
              <button
                onClick={() => setIsAutoDetecting(!isAutoDetecting)}
                className={clsx(
                  "flex items-center gap-2 px-4 py-1 rounded-full transition-all text-sm font-bold",
                  isAutoDetecting ? "bg-red-500/20 text-red-400 border border-red-500/50" : "bg-green-500/20 text-green-400 border border-green-500/50"
                )}
              >
                {isAutoDetecting ? <><Square size={14} fill="currentColor" /> 중지</> : <><Play size={14} fill="currentColor" /> 시작</>}
              </button>
            </div>

            {!capturedImage ? (
              <CameraFeed ref={cameraRef} onCapture={handleCapture} label="실시간 화면" results={realTimeResult} />
            ) : (
              <div className="flex flex-col items-center space-y-4 w-full max-w-lg">
                <img src={capturedImage} alt="Captured" className="w-full rounded-lg shadow-lg border border-gray-700" />
                <div className="flex space-x-4">
                  <button onClick={handleRetake} className="px-6 py-2 bg-gray-700 hover:bg-gray-600 rounded-full transition flex items-center gap-2">
                    <RefreshCw size={18} /> 다시 찍기
                  </button>
                  <button
                    onClick={handleRecognize}
                    disabled={isLoading}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed rounded-full font-bold transition flex items-center gap-2"
                  >
                    {isLoading ? "처리 중..." : <><ScanFace size={18} /> 식별하기</>}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Register Tab */}
        {activeTab === 'register' && (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left: Input Form */}
            <div className="flex-1 bg-gray-800 p-6 rounded-xl border border-gray-700 h-fit">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-400">
                <UserPlus /> 새 사용자 등록
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">이름</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="이름을 입력하세요 (예: 홍길동)"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">캡처된 얼굴 ({regImages.length})</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {regImages.map((img, idx) => (
                      <div key={idx} className="relative group w-16 h-16 rounded-lg overflow-hidden border border-gray-600">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button
                          onClick={() => setRegImages(regImages.filter((_, i) => i !== idx))}
                          className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                    {regImages.length === 0 && (
                      <div className="text-gray-500 text-sm italic">캡처된 이미지가 없습니다.</div>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleRegisterSubmit}
                  disabled={isLoading || !regName || regImages.length === 0}
                  className="w-full py-3 mt-4 bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-bold transition shadow-lg"
                >
                  {isLoading ? "등록 중..." : `사용자 등록`}
                </button>
              </div>
            </div>

            {/* Right: Camera */}
            <div className="flex-1 flex flex-col items-center">
              {!capturedImage ? (
                <div className="w-full">
                  <CameraFeed onCapture={handleCapture} label="등록을 위한 캡처" />
                  <p className="text-center text-gray-400 text-sm mt-2">
                    팁: 정확도를 높이려면 다양한 각도에서 촬영하세요.
                  </p>
                </div>
              ) : (
                <div className="w-full max-w-lg flex flex-col gap-4">
                  <img src={capturedImage} alt="Preview" className="w-full rounded-lg border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                  <div className="flex gap-2 justify-center">
                    <button onClick={handleRetake} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition">
                      버리기
                    </button>
                    <button onClick={startRegistration} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition font-semibold">
                      컬렉션에 추가
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users List Tab */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Object.entries(usersList).map(([id, user]) => (
              <div key={id} className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-blue-500/50 transition duration-300">
                <div className="aspect-square bg-gray-900 group relative">
                  {user.image_paths && user.image_paths[0] ? (
                    <img
                      src={`http://localhost:8000/static/${user.image_paths[0]}`}
                      alt={user.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (<div className="w-full h-full flex items-center justify-center text-gray-600">
                    <Users size={48} />
                  </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg text-white">{user.name}</h3>
                  <p className="text-sm text-gray-400">ID: {id}</p>
                  <p className="text-xs text-gray-500 mt-2">등록일: {user.created_at}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center text-gray-500 text-sm border-t border-gray-800">
        &copy; {new Date().getFullYear()} 얼굴 인식 시스템. InsightFace & FastAPI 제공.
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 font-medium",
        active
          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
          : "text-gray-400 hover:text-white hover:bg-gray-700"
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

export default App
