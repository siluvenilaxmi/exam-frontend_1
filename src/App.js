import React, { useState, useEffect } from 'react';

// 🛑 REPLACE THE LINK BELOW WITH YOUR ACTUAL RENDER LIVE LINK FROM YOUR DASHBOARD
const LIVE_BACKEND_URL = 'https://exam-backend-1-gfdl.onrender.com'; 

function App() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(600);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState("");
  
  // View Toggle: 'student' or 'admin'
  const [view, setView] = useState('student');

  // Admin Form State
  const [newQuestion, setNewQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);

  // Fetch questions from backend
  const fetchQuestions = () => {
    fetch(`${LIVE_BACKEND_URL}/api/questions`)
      .then(res => res.json())
      .then(data => setQuestions(data))
      .catch(err => console.error("Error:", err));
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (timeLeft === 0 && view === 'student') { handleExamSubmit(); return; }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, view]);

  const handleSelect = (qIndex, optionIndex) => {
    setAnswers({ ...answers, [qIndex]: optionIndex });
  };

  const handleExamSubmit = () => {
    fetch(`${LIVE_BACKEND_URL}/api/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentName: "Candidate", studentAnswers: answers })
    })
    .then(res => res.json())
    .then(data => {
      setResult(data.score);
      setSubmitted(true);
    });
  };

  // Function for Admin to submit a new question
  const handleAdminSubmit = (e) => {
    e.preventDefault();
    const questionData = {
      questionText: newQuestion,
      options: options,
      correctAnswer: parseInt(correctAnswer)
    };

    fetch(`${LIVE_BACKEND_URL}/api/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify([questionData]) // Wrapped in array as backend uses insertMany
    })
    .then(res => res.json())
    .then(() => {
      alert("Question Added Successfully!");
      // Reset Form
      setNewQuestion("");
      setOptions(["", "", "", ""]);
      setCorrectAnswer(0);
      fetchQuestions(); // Refresh question list
    })
    .catch(err => console.error("Error adding question:", err));
  };

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...options];
    updatedOptions[index] = value;
    setOptions(updatedOptions);
  };

  // --- RENDERING VIEWS ---

  if (submitted) return <div style={{padding: 50, textAlign: 'center'}}><h2>Exam Finished! Your Score: {result}</h2></div>;

  return (
    <div style={{ padding: '30px', fontFamily: 'Arial', maxWidth: '800px', margin: '0 auto' }}>
      {/* Secret Admin Toggle Switch */}
      <div style={{ textAlign: 'right' }}>
        <button onClick={() => setView(view === 'student' ? 'admin' : 'student')} style={{ background: '#333', color: '#fff', padding: '5px 10px', cursor: 'pointer' }}>
          Switch to {view === 'student' ? 'Admin Mode' : 'Student Mode'}
        </button>
      </div>

      {view === 'student' ? (
        // STUDENT VIEW
        <div>
          <h1>Recruitment Examination</h1>
          <h3 style={{ color: 'red' }}>Time Remaining: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</h3>
          <hr />
          {questions.map((q, qIndex) => (
            <div key={q._id || qIndex} style={{ margin: '20px 0', padding: '15px', border: '1px solid #eee' }}>
              <h3>{qIndex + 1}. {q.questionText}</h3>
              {q.options.map((option, oIndex) => (
                <label key={oIndex} style={{ display: 'block', margin: '8px 0' }}>
                  <input type="radio" name={`q${qIndex}`} onChange={() => handleSelect(qIndex, oIndex)} /> {option}
                </label>
              ))}
            </div>
          ))}
          <button onClick={handleExamSubmit} style={{ padding: '10px 20px', background: '#007BFF', color: 'white', border: 'none', cursor: 'pointer' }}>Submit Exam</button>
        </div>
      ) : (
        // ADMIN PORTAL VIEW
        <div>
          <h1>Admin Dashboard: Add Exam Questions</h1>
          <hr />
          <form onSubmit={handleAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', background: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
            <label>
              <strong>Question Text:</strong>
              <input type="text" value={newQuestion} onChange={(e) => setNewQuestion(e.target.value)} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} placeholder="e.g., What is the capital of France?" />
            </label>

            <div>
              <strong>Options (Provide 4 choices):</strong>
              {options.map((opt, i) => (
                <input key={i} type="text" value={opt} onChange={(e) => handleOptionChange(i, e.target.value)} required style={{ width: '100%', padding: '8px', margin: '5px 0' }} placeholder={`Option ${i}`} />
              ))}
            </div>

            <label>
              <strong>Correct Option Index (0 to 3):</strong>
              <select value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                <option value={0}>Option 0 (First choice)</option>
                <option value={1}>Option 1 (Second choice)</option>
                <option value={2}>Option 2 (Third choice)</option>
                <option value={3}>Option 3 (Fourth choice)</option>
              </select>
            </label>

            <button type="submit" style={{ padding: '12px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Save Question to Server</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;