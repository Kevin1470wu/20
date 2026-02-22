/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, Trophy, RotateCcw, Play, ArrowRight, Edit3 } from 'lucide-react';
import { Whiteboard } from './components/Whiteboard';

type GameState = 'START' | 'PLAYING' | 'FINISHED';

interface Question {
  num1: number;
  num2: number;
  operator: '+' | '-';
  answer: number;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  
  const whiteboardContainerRef = useRef<HTMLDivElement>(null);
  const [whiteboardSize, setWhiteboardSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (showWhiteboard && whiteboardContainerRef.current) {
      const updateSize = () => {
        if (whiteboardContainerRef.current) {
          setWhiteboardSize({
            width: whiteboardContainerRef.current.offsetWidth,
            height: whiteboardContainerRef.current.offsetHeight - 64 // subtract toolbar height
          });
        }
      };
      updateSize();
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }
  }, [showWhiteboard]);

  const generateQuestions = useCallback((count: number) => {
    const newQuestions: Question[] = [];
    for (let i = 0; i < count; i++) {
      const isAddition = Math.random() > 0.5;
      if (isAddition) {
        const n1 = Math.floor(Math.random() * 11) + 10;
        const n2 = Math.floor(Math.random() * 11) + 10;
        newQuestions.push({ num1: n1, num2: n2, operator: '+', answer: n1 + n2 });
      } else {
        const n1 = Math.floor(Math.random() * 11) + 10;
        const n2 = Math.floor(Math.random() * (n1 + 1));
        newQuestions.push({ num1: n1, num2: n2, operator: '-', answer: n1 - n2 });
      }
    }
    return newQuestions;
  }, []);

  const startGame = () => {
    setQuestions(generateQuestions(10));
    setCurrentQuestionIndex(0);
    setScore({ correct: 0, incorrect: 0 });
    setGameState('PLAYING');
    setFeedback(null);
    setIsAnswered(false);
    setUserAnswer('');
    setShowWhiteboard(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnswered || !userAnswer) return;

    const currentQ = questions[currentQuestionIndex];
    const isCorrect = parseInt(userAnswer) === currentQ.answer;

    setIsAnswered(true);
    if (isCorrect) {
      setScore(prev => ({ ...prev, correct: prev.correct + 1 }));
      setFeedback({ isCorrect: true, message: '✅ 回答正确！' });
    } else {
      setScore(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
      const penaltyQuestions = generateQuestions(2);
      setQuestions(prev => [...prev, ...penaltyQuestions]);
      setFeedback({ 
        isCorrect: false, 
        message: `❌ 回答错误，正确答案是：${currentQ.answer}。罚 2 题！` 
      });
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setUserAnswer('');
      setFeedback(null);
      setIsAnswered(false);
    } else {
      setGameState('FINISHED');
      setShowWhiteboard(false);
    }
  };

  if (gameState === 'START') {
    return (
      <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-[32px] p-8 shadow-xl text-center border border-black/5"
        >
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Play className="w-10 h-10 text-emerald-600 fill-current" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">
            10～20 以内加减法闯关
          </h1>
          <div className="text-gray-600 mb-8 space-y-2 leading-relaxed">
            <p>欢迎来到闯关游戏！本关初始 10 道题。</p>
            <p className="font-semibold text-rose-600">⚠️ 注意：每答错一题，将额外增加 2 道题！</p>
            <p>准备好了吗？</p>
          </div>
          <button 
            onClick={startGame}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
          >
            现在开始！ <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    );
  }

  if (gameState === 'FINISHED') {
    const isPassed = score.incorrect === 0;
    return (
      <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-[32px] p-8 shadow-xl text-center border border-black/5"
        >
          <div className={`w-20 h-20 ${isPassed ? 'bg-yellow-100' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-6`}>
            <Trophy className={`w-10 h-10 ${isPassed ? 'text-yellow-600' : 'text-blue-600'}`} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">挑战结束！</h2>
          <p className="text-gray-500 mb-8">你一共完成了 {questions.length} 道题！</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <div className="text-emerald-600 text-sm font-medium uppercase tracking-wider mb-1">答对</div>
              <div className="text-3xl font-bold text-emerald-700">{score.correct}</div>
            </div>
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100">
              <div className="text-rose-600 text-sm font-medium uppercase tracking-wider mb-1">答错</div>
              <div className="text-3xl font-bold text-rose-700">{score.incorrect}</div>
            </div>
          </div>

          <div className={`mb-8 p-4 rounded-2xl font-bold text-lg ${score.incorrect === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
            {score.incorrect === 0 ? '完美通关！太棒了！🌟' : '终于完成了所有题目！继续加油！💪'}
          </div>

          <button 
            onClick={startGame}
            className="w-full bg-gray-900 hover:bg-black text-white font-semibold py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" /> 重新开始
          </button>
        </motion.div>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-[#f5f5f0] flex flex-col items-center justify-center p-4 md:p-8 font-sans">
      <div className={`w-full max-w-6xl grid grid-cols-1 ${showWhiteboard ? 'lg:grid-cols-2' : ''} gap-8 items-start`}>
        {/* Game Area */}
        <div className="w-full max-w-md mx-auto lg:mx-0 lg:ml-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest">第 {currentQuestionIndex + 1} / {questions.length} 题</span>
              <span className="text-xs font-mono text-gray-400">正确: {score.correct} | 错误: {score.incorrect}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-500"
                initial={false}
                animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-[32px] p-8 shadow-xl border border-black/5 relative overflow-hidden"
            >
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="text-center">
                  <div className="text-5xl font-bold text-gray-900 tracking-tighter mb-4">
                    {currentQ.num1} {currentQ.num2 < 0 ? '' : currentQ.operator} {Math.abs(currentQ.num2)} = ?
                  </div>
                </div>

                <div className="relative">
                  <input
                    autoFocus
                    type="number"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    disabled={isAnswered}
                    placeholder="输入答案"
                    className="w-full text-center text-4xl font-bold py-6 bg-gray-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl outline-none transition-all placeholder:text-gray-300 disabled:opacity-50"
                  />
                </div>

                {!isAnswered ? (
                  <button
                    type="submit"
                    disabled={!userAnswer}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-semibold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-emerald-200"
                  >
                    提交答案
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <div className={`flex items-center gap-3 p-4 rounded-2xl font-medium ${feedback?.isCorrect ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                      {feedback?.isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                      <span>{feedback?.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={nextQuestion}
                      className="w-full bg-gray-900 hover:bg-black text-white font-semibold py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      下一题 <ArrowRight className="w-5 h-5" />
                    </button>
                  </motion.div>
                )}
              </form>
            </motion.div>
          </AnimatePresence>

          <button 
            onClick={() => setShowWhiteboard(!showWhiteboard)}
            className="mt-6 w-full lg:hidden bg-white text-gray-600 font-medium py-3 rounded-2xl border border-black/5 flex items-center justify-center gap-2 shadow-sm"
          >
            <Edit3 className="w-4 h-4" /> {showWhiteboard ? '隐藏草稿' : '显示草稿'}
          </button>
        </div>

        {/* Whiteboard Area */}
        {showWhiteboard && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full h-[500px] lg:h-[600px] flex flex-col"
            ref={whiteboardContainerRef}
          >
            <Whiteboard width={whiteboardSize.width} height={whiteboardSize.height} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
