import React, { useState } from 'react';

// Configuration - Your Make.com webhook URL
const WEBHOOK_URL = 'https://hook.us2.make.com/1qnuy7ecsmzjqf7golw1oiumqvqgap2n';

function App() {
  // State
  const [screen, setScreen] = useState('welcome'); // welcome, survey, complete
  const [surveyType, setSurveyType] = useState('leadership');
  const [clientName, setClientName] = useState('');
  const [respondentName, setRespondentName] = useState('');
  const [respondentRole, setRespondentRole] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [response, setResponse] = useState('');
  const [completionPct, setCompletionPct] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initial questions for each survey type
  const initialQuestions = {
    leadership: {
      id: 'Q1.01',
      text: 'What is the full legal name of your company?'
    },
    employee: {
      id: 'E1.01',
      text: 'What is your job title or role?'
    }
  };

  // Start survey
  const startSurvey = () => {
    if (!clientName.trim()) {
      setError('Please enter a client/company name');
      return;
    }
    if (surveyType === 'employee' && !respondentName.trim()) {
      setError('Please enter your name');
      return;
    }
    setError(null);
    setCurrentQuestion(initialQuestions[surveyType]);
    setScreen('survey');
  };

  // Submit response
  const submitResponse = async () => {
    if (!response.trim()) {
      setError('Please enter a response');
      return;
    }

    setIsLoading(true);
    setError(null);

    const payload = {
      client_name: clientName,
      question_id: currentQuestion.id,
      response: response,
      respondent_type: surveyType,
      ...(surveyType === 'employee' && {
        respondent_name: respondentName,
        respondent_role: respondentRole
      })
    };

    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (data.success) {
        setCompletionPct(data.completion_pct || 0);
        setQuestionsAnswered(prev => prev + 1);

        if (data.next_question && data.next_question.question_id !== 'COMPLETE' && data.next_question.id !== 'COMPLETE') {
          setCurrentQuestion({
            id: data.next_question.id || data.next_question.question_id,
            text: data.next_question.text,
            why: data.next_question.why
          });
          setResponse('');
        } else {
          setScreen('complete');
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Failed to submit. Please check your connection and try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Enter key (Shift+Enter for new line)
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && screen === 'survey') {
      e.preventDefault();
      submitResponse();
    }
  };

  // Welcome Screen
  if (screen === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl mb-4 shadow-lg shadow-blue-500/25">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Digital Twin</h1>
            <p className="text-slate-400">Business Intelligence Survey</p>
          </div>

          {/* Card */}
          <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6 shadow-2xl">
            {/* Survey Type Toggle */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-3">Survey Type</label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900/50 rounded-xl">
                <button
                  onClick={() => setSurveyType('leadership')}
                  className={`py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                    surveyType === 'leadership'
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  👔 Leadership
                </button>
                <button
                  onClick={() => setSurveyType('employee')}
                  className={`py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                    surveyType === 'employee'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  👷 Employee
                </button>
              </div>
            </div>

            {/* Client Name */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter company name"
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
              />
            </div>

            {/* Employee Fields */}
            {surveyType === 'employee' && (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={respondentName}
                    onChange={(e) => setRespondentName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition-all"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Your Role
                  </label>
                  <input
                    type="text"
                    value={respondentRole}
                    onChange={(e) => setRespondentRole(e.target.value)}
                    placeholder="e.g., Project Manager, Foreman"
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition-all"
                  />
                </div>
              </>
            )}

            {/* Error */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Start Button */}
            <button
              onClick={startSurvey}
              className={`w-full py-4 rounded-xl font-semibold text-white transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg ${
                surveyType === 'leadership'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-blue-500/25'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-500/25'
              }`}
            >
              Start Survey →
            </button>

            {/* Info */}
            <p className="text-center text-slate-500 text-xs mt-4">
              {surveyType === 'leadership' 
                ? '~15-20 questions • Takes about 20-30 minutes'
                : '~10-15 questions • Takes about 10-15 minutes'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Survey Screen
  if (screen === 'survey') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
        {/* Header */}
        <header className="border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${
                surveyType === 'leadership' 
                  ? 'from-blue-500 to-cyan-500' 
                  : 'from-emerald-500 to-teal-500'
              } flex items-center justify-center`}>
                <span className="text-lg">{surveyType === 'leadership' ? '👔' : '👷'}</span>
              </div>
              <div>
                <h1 className="text-white font-semibold">{clientName}</h1>
                <p className="text-slate-400 text-sm">
                  {surveyType === 'leadership' ? 'Leadership Survey' : `Employee Survey • ${respondentName}`}
                </p>
              </div>
            </div>
            
            {/* Progress */}
            <div className="text-right">
              <div className="text-2xl font-bold text-white">{completionPct}%</div>
              <div className="text-slate-400 text-xs">{questionsAnswered} answered</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="h-1 bg-slate-700">
            <div 
              className={`h-full transition-all duration-500 ${
                surveyType === 'leadership'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500'
              }`}
              style={{ width: `${Math.min(completionPct, 100)}%` }}
            />
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full">
            {/* Question Card */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-8 shadow-2xl">
              {/* Question ID */}
              <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-4 ${
                surveyType === 'leadership'
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              }`}>
                {currentQuestion?.id}
              </div>

              {/* Question Text */}
              <h2 className="text-2xl font-semibold text-white mb-6 leading-relaxed">
                {currentQuestion?.text}
              </h2>

              {/* Why this matters */}
              {currentQuestion?.why && (
                <div className="mb-6 p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-400">💡</span>
                    <p className="text-slate-400 text-sm">{currentQuestion.why}</p>
                  </div>
                </div>
              )}

              {/* Response Input */}
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your answer here... (Shift+Enter for new line)"
                rows={4}
                disabled={isLoading}
                className="w-full px-4 py-4 bg-slate-900/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all resize-none disabled:opacity-50"
                autoFocus
              />

              {/* Error */}
              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                onClick={submitResponse}
                disabled={isLoading || !response.trim()}
                className={`mt-6 w-full py-4 rounded-xl font-semibold text-white transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg ${
                  surveyType === 'leadership'
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-blue-500/25'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-500/25'
                }`}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  'Submit & Continue →'
                )}
              </button>

              {/* Skip hint */}
              <p className="text-center text-slate-500 text-xs mt-4">
                Press Enter to submit • Be as detailed as possible for better insights
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Complete Screen
  if (screen === 'complete') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          {/* Success Animation */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full mb-6 shadow-lg shadow-emerald-500/25">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Survey Complete!</h1>
            <p className="text-slate-400">Thank you for your responses</p>
          </div>

          {/* Stats */}
          <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-1">{questionsAnswered}</div>
                <div className="text-slate-400 text-sm">Questions Answered</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-emerald-400 mb-1">{completionPct}%</div>
                <div className="text-slate-400 text-sm">Data Completion</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <button
            onClick={() => {
              setScreen('welcome');
              setResponse('');
              setQuestionsAnswered(0);
              setCompletionPct(0);
              if (surveyType === 'employee') {
                setRespondentName('');
                setRespondentRole('');
              }
            }}
            className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-500/25"
          >
            Start Another Survey
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default App;
