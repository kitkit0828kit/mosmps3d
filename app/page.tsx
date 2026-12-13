'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { supabase } from '../lib/supabase';

const QuizArena = dynamic(() => import('../components/QuizArena'), { ssr: false });

export default function HomePage() {
  const [question, setQuestion] = useState<any>(null);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('點擊下方黑色畫面後，用 WASD 移動白色方塊走進正確答案區！');

  useEffect(() => {
    async function loadQuestion() {
      const { data } = await supabase.from('questions').select('*').limit(1).single();
      if (data) setQuestion(data);
    }
    loadQuestion();
  }, []);

  const handleAnswer = async (isCorrect: boolean) => {
    if (isCorrect) {
      const newScore = score + 10;
      setScore(newScore);
      setMessage('答對了！積分 +10');
      await supabase.from('scores').insert({ player_name: 'Student_1', points: newScore });
    } else {
      setMessage('答錯了，再試一次！');
    }
  };

  return (
    <main style={{ padding: '32px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>3D 跑道搶答測試</h1>
        <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#059669' }}>總分：{score}</span>
      </div>

      {question ? (
        <>
          <div style={{ padding: '16px', backgroundColor: '#e2e8f0', borderRadius: '8px', fontSize: '18px', fontWeight: 'bold', marginBottom: '12px' }}>
            題目：{question.question_text}
          </div>
          <p style={{ color: '#475569', marginBottom: '16px' }}>{message}</p>
          <QuizArena question={question} onAnswer={handleAnswer} />
        </>
      ) : (
        <p>載入題目中...（若長時間停留，請確認 Supabase 已有題目且環境變數正確）</p>
      )}
    </main>
  );
}
