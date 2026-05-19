import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ArrowLeft, Plus, Send, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { RootState, addDoubt, markQuestionDoubted } from '../store';

interface DoubtPrefill {
  questionId?: string;
  subject?: string;
  chapter?: string;
  text?: string;
}

export const DoubtsPage: React.FC = () => {
  const doubts = useSelector((state: RootState) => state.app.doubts);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const prefill: DoubtPrefill | undefined = (location.state as { prefill?: DoubtPrefill } | null)?.prefill;
  const [isAdding, setIsAdding] = useState(false);
  const [text, setText] = useState('');
  const [subject, setSubject] = useState('General');
  const [chapter, setChapter] = useState('Misc');
  const [questionId, setQuestionId] = useState<string | undefined>(undefined);

  // If we arrived here from a "Post a doubt" button on a QuestionCard, open the
  // composer pre-filled with that question's context.
  useEffect(() => {
    if (!prefill) return;
    setIsAdding(true);
    if (prefill.subject) setSubject(prefill.subject);
    if (prefill.chapter) setChapter(prefill.chapter);
    if (prefill.text) setText(prefill.text);
    if (prefill.questionId) setQuestionId(prefill.questionId);
    // Clear the location state so the prefill doesn't reapply on revisit.
    navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = () => {
    if (!text.trim()) return;
    dispatch(addDoubt({ subject, chapter, text, questionId }));
    if (questionId) dispatch(markQuestionDoubted(questionId));
    setText('');
    setSubject('General');
    setChapter('Misc');
    setQuestionId(undefined);
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Q&amp;A</p>
            <h2 className="text-xl font-black tracking-tight">Doubts</h2>
          </div>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="w-11 h-11 rounded-2xl bg-brand text-white flex items-center justify-center shadow-lg shadow-brand/30 active:scale-95 transition-transform"
        >
          <Plus size={22} />
        </button>
      </div>

      {isAdding && (
        <div className="rounded-3xl border border-brand/40 bg-surface-2 p-5 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-widest text-brand">New doubt</h3>
          {(subject !== 'General' || chapter !== 'Misc' || questionId) && (
            <div className="flex flex-wrap gap-1.5 items-center">
              {subject && subject !== 'General' && (
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-brand/15 text-brand">
                  {subject}
                </span>
              )}
              {chapter && chapter !== 'Misc' && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-surface-1 text-text-secondary truncate max-w-[200px]">
                  {chapter}
                </span>
              )}
              {questionId && (
                <span className="text-[10px] font-mono text-text-tertiary px-2 py-0.5 rounded-full bg-surface-1">
                  ↳ {questionId}
                </span>
              )}
            </div>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What are you stuck on?"
            className="w-full bg-surface-1 border border-gray-700 rounded-2xl p-3 text-sm text-text-primary focus:border-brand outline-none min-h-[140px]"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 rounded-xl border border-gray-700 text-xs font-black uppercase tracking-widest text-text-secondary hover:text-white">
              Cancel
            </button>
            <button onClick={handleAdd} className="px-4 py-2 rounded-xl bg-brand text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
              Post <Send size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {doubts.length === 0 ? (
          <p className="text-center text-text-tertiary py-20 text-sm">No doubts yet.</p>
        ) : (
          doubts.map((d) => (
            <Link
              key={d.id}
              to={`/doubts/${d.id}`}
              className="block rounded-3xl border border-gray-800 bg-surface-2 hover:bg-surface-3 p-5 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand">{d.subject} · {d.chapter}</span>
                {d.status === 'ANSWERED' ? (
                  <span className="flex items-center gap-1 text-[10px] font-black text-status-success uppercase tracking-wider">
                    <CheckCircle2 size={12} /> Answered
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] font-black text-status-warning uppercase tracking-wider">
                    <Clock size={12} /> Pending
                  </span>
                )}
              </div>
              <p className="text-sm text-text-primary leading-relaxed line-clamp-2">{d.text}</p>
              <div className="flex justify-between items-center mt-3">
                <span className="text-[10px] text-text-tertiary">{new Date(d.createdAt).toLocaleDateString()}</span>
                <span className="text-brand text-[11px] font-black uppercase tracking-widest flex items-center gap-1">
                  View detail <ChevronRight size={12} />
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export const DoubtDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const doubt = useSelector((state: RootState) => state.app.doubts.find((d) => d.id === id));
  const navigate = useNavigate();

  if (!doubt) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/doubts')} className="p-2 rounded-xl bg-surface-2">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-black">Doubt not found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/doubts')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-black tracking-tight">Doubt detail</h2>
      </div>

      <div className="rounded-3xl border border-gray-800 bg-surface-2 p-5 space-y-3">
        <div className="flex justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-brand">{doubt.subject} · {doubt.chapter}</span>
          <span className="text-[10px] text-text-tertiary">{new Date(doubt.createdAt).toLocaleString()}</span>
        </div>
        <p className="text-base font-medium text-white leading-relaxed">{doubt.text}</p>
        {doubt.questionId && (
          <div className="rounded-xl border border-gray-800 bg-surface-1 p-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-1">Related question</p>
            <p className="font-mono text-xs text-text-secondary">{doubt.questionId}</p>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">
          {doubt.status === 'ANSWERED' ? 'Verified answer' : 'Waiting for an answer'}
        </p>
        {doubt.status === 'ANSWERED' ? (
          <div className="rounded-3xl border border-status-success/30 bg-status-success/5 p-5">
            <p className="text-sm text-text-primary leading-relaxed">{doubt.answer}</p>
            <div className="mt-4 flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-status-success text-white flex items-center justify-center text-xs font-black">B</div>
              <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary">Brritto teacher</p>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-gray-700 p-8 text-center">
            <Clock size={28} className="mx-auto text-status-warning mb-2" />
            <p className="text-xs text-text-secondary">Our teachers are reviewing your doubt. You&apos;ll be notified once answered.</p>
          </div>
        )}
      </div>
    </div>
  );
};
