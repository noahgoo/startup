import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { TestQuestion } from "../components/testQuestion.jsx";
import { apiFetch } from "../components/api.js";
import { notifier } from "../components/toastNotifer";

export function TakeQuiz() {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const [quizArray, setQuizArray] = React.useState([]);
  const [activeQuestions, setActiveQuestions] = React.useState([]);
  const [wrongQuestions, setWrongQuestions] = React.useState([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [finished, setFinished] = React.useState(false);
  const [showAnswer, setShowAnswer] = React.useState(false);
  const [questionTotal, setQuestionTotal] = React.useState(
    activeQuestions.length,
  );
  const [randomQuote, setRandomQuote] = React.useState(null);
  const [userEmail, setUserEmail] = React.useState(null);

  // Get current user
  React.useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUserEmail(data?.email ?? null));
  }, []);

  // Get quiz info
  React.useEffect(() => {
    apiFetch("/api/quiz/get")
      .then((res) => res.json())
      .then((data) => {
        setQuizArray(data);
        const existing = data.find((q) => q.id === Number(quizId));
        if (existing) {
          setActiveQuestions(existing.questions);
          setQuestionTotal(existing.questions.length);
        }
      });
  }, []);

  // 3rd party API quote
  React.useEffect(() => {
    // Call dummyjson API for a random quote
    fetch("https://dummyjson.com/quotes/random")
      .then((response) => response.json())
      .then((data) => {
        setRandomQuote({ text: data.quote, author: data.author });
      })
      .catch((err) => console.error("Quote fetch failed:", err));
  }, []);

  if (!quizId || quizArray.length === 0) {
    return (
      <main className="flex-1 px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <p className="text-slate-600 text-center col-span-full">
            Please choose a quiz from the dashboard to begin your test.
          </p>
        </div>
      </main>
    );
  }
  const barWidth = ((currentIndex + 1) / activeQuestions.length) * 100 + "%";
  const currentQuestion = activeQuestions[currentIndex].question;
  const currentAnswer = activeQuestions[currentIndex].answer;
  if (finished) {
    return (
      <main className="flex-1 px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-6">
              Quiz Complete!
            </h2>
            <button
              className="text-red-600 border border-red-600 rounded-lg px-4 py-1 hover:bg-red-100 transition"
              onClick={() => navigate("/dashboard")}
            >
              Return to Dashboard
            </button>
          </div>
          <div className="bg-white rounded-xl shadow-md p-8 mb-8 text-center">
            <p className="text-6xl font-bold text-teal-600 mb-4">
              {score}/{questionTotal}
            </p>
            <p className="text-slate-700 text-lg mb-2">
              You got {score} out of {questionTotal} questions correct
            </p>
            <p className="text-slate-500">
              {score === questionTotal
                ? "Perfect score!"
                : score >= questionTotal / 2
                  ? "Nice work!"
                  : "Keep practicing!"}
            </p>
          </div>
          <div className="flex justify-center">
            <button
              className="bg-teal-700 hover:bg-teal-500 text-white px-4 py-2 rounded-lg"
              onClick={() => {
                if (wrongQuestions.length > 0) {
                  setActiveQuestions(wrongQuestions);
                  setWrongQuestions([]);
                  setCurrentIndex(0);
                  setScore(0);
                  setFinished(false);
                  setQuestionTotal(wrongQuestions.length);
                } else {
                  alert("No questions to redo!");
                  navigate("/dashboard");
                }
              }}
            >
              Redo Missed Questions
            </button>
          </div>
          <div className="mt-8 bg-gradient-to-r from-teal-50 to-emerald-50 p-8 rounded-xl border border-teal-200">
            <h4 className="text-medium font-semibold text-slate-700 mb-3">
              Motivational Quote
            </h4>

            <p className="text-lg text-slate-700 italic mb-4">
              {randomQuote.text}
            </p>
            <p className="text-sm text-slate-700">– {randomQuote.author}</p>
          </div>
        </div>
      </main>
    );
  }
  return (
    <main className="flex-1 px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-800 mb-6">Take Quiz</h2>
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-700 font-medium text-sm">Progress</span>
            <span className="text-slate-700 text-sm">
              Question {currentIndex + 1} of {questionTotal}
            </span>
          </div>
          <div className="w-full bg-slate-300 rounded-full h-2">
            <div
              className="bg-gradient-to-br from-teal-700 to-teal-500 h-2 rounded-full"
              style={{ width: barWidth }}
            ></div>
          </div>
        </div>
        <TestQuestion
          question={currentQuestion}
          answer={currentAnswer}
          showAnswer={showAnswer}
          onCorrect={() => {
            setScore(score + 1);
            if (currentIndex + 1 >= questionTotal) {
              setFinished(true);
              notifier.send({ user: userEmail });
            } else {
              setCurrentIndex(currentIndex + 1);
            }
            setShowAnswer(false);
          }}
          onWrong={() => {
            setWrongQuestions([
              ...wrongQuestions,
              activeQuestions[currentIndex],
            ]);
            if (currentIndex + 1 >= questionTotal) {
              setFinished(true);
              notifier.send({ user: userEmail });
            } else {
              setCurrentIndex(currentIndex + 1);
            }
            setShowAnswer(false);
          }}
          onNextQuestion={() => {
            setShowAnswer(true);
          }}
        />
      </div>
    </main>
  );
}
