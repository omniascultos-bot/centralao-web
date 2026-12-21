import { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  Wrench,
  ShoppingBag,
  Truck,
  MapPin,
} from 'lucide-react';
import { ModalSheet } from './ModalSheet';
import { MediaFallback } from './MediaFallback';
import { LUANDA_LOCATIONS, getInitials } from '../data/mockData';
import type { CommunityPost, LuandaLocation, PostCategory, TabKey } from '../types';

interface ComunidadeViewProps {
  posts: CommunityPost[];
  searchQuery: string;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, author: string, text: string) => void;
  onCreatePost: (payload: {
    author: string;
    location: LuandaLocation;
    category: PostCategory;
    content: string;
  }) => void;
  onNavigateTab: (tab: TabKey) => void;
}

const POST_CATEGORIES: Array<'Todas' | PostCategory> = [
  'Todas',
  'Recomendação',
  'Dica',
  'Obra',
  'Negócios',
];

export function ComunidadeView({
  posts,
  searchQuery,
  onToggleLike,
  onAddComment,
  onCreatePost,
  onNavigateTab,
}: ComunidadeViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | PostCategory>('Todas');
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({
    'post-1': true,
  });
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [newPostOpen, setNewPostOpen] = useState(false);

  const [postAuthor, setPostAuthor] = useState('Mateus Fernandes');
  const [postLocation, setPostLocation] = useState<LuandaLocation>('Camama');
  const [postCategory, setPostCategory] = useState<PostCategory>('Recomendação');
  const [postContent, setPostContent] = useState('');
  const [postError, setPostError] = useState('');

  const filteredPosts = posts.filter((post) => {
    const matchesCat = selectedCategory === 'Todas' || post.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      post.content.toLowerCase().includes(q) ||
      post.author.toLowerCase().includes(q) ||
      post.location.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const handleToggleComments = (postId: string) => {
    setExpandedComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleSubmitComment = (postId: string) => {
    const draft = (commentDrafts[postId] || '').trim();
    if (!draft) return;
    onAddComment(postId, 'Mateus Fernandes', draft);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    setExpandedComments((prev) => ({ ...prev, [postId]: true }));
  };

  const handleCreatePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = postContent.trim();
    if (clean.length < 8) {
      setPostError('Escreva uma mensagem com pelo menos 8 caracteres.');
      return;
    }
    onCreatePost({
      author: postAuthor.trim() || 'Membro CentralAO',
      location: postLocation,
      category: postCategory,
      content: clean,
    });
    setPostContent('');
    setPostError('');
    setNewPostOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Intro & Create Post Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#F97316] mb-1">
            Comunidade, Mestres e Negócios em Angola
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-balance">
            Feed da Comunidade
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Partilhe experiências, peça recomendações e acompanhe dicas de Luanda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewPostOpen(true)}
          className="min-h-[44px] px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-sm shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Nova Publicação
        </button>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {POST_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Main Responsive Split (Feed + Helpful Desktop Context Column) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
              <p className="font-display font-bold text-[#0F172A]">
                Nenhuma publicação encontrada
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Experimente outro filtro ou crie a primeira conversa sobre este tema.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Todas');
                  setNewPostOpen(true);
                }}
                className="mt-4 min-h-[44px] px-4 rounded-xl bg-[#0F172A] text-white text-sm font-semibold"
              >
                Publicar agora
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const isExpanded = Boolean(expandedComments[post.id]);
              return (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <div className="p-4 sm:p-5">
                    {/* Post header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-full ${post.avatarColor} text-white flex items-center justify-center font-display text-xs font-bold shrink-0`}
                        >
                          {post.initials || getInitials(post.author)}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-sm font-semibold text-[#0F172A] truncate">
                            {post.author}
                          </h2>
                          <p className="text-xs text-slate-500 flex items-center flex-wrap gap-x-1.5 mt-0.5">
                            <span>{post.location}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.timeAgo}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Body text */}
                    <p className="text-[15px] text-slate-800 leading-relaxed mt-3.5 whitespace-pre-line">
                      {post.content}
                    </p>
                  </div>

                  {/* Optional photography */}
                  {post.imageUrl && (
                    <MediaFallback
                      src={post.imageUrl}
                      alt={post.imageAlt || `Imagem da publicação de ${post.author}`}
                      aspectClass="aspect-[16/9]"
                    />
                  )}

                  {/* Actions */}
                  <div className="px-4 sm:px-5 py-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleLike(post.id)}
                        className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          post.likedByMe
                            ? 'text-[#F97316] bg-[#FFF7ED]'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={post.likedByMe ? '#F97316' : 'none'}
                        />
                        <span className="tabular-nums">{post.likes}</span>
                        <span className="hidden sm:inline">Gostar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleComments(post.id)}
                        className="min-h-[42px] px-3 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span className="tabular-nums">{post.comments.length}</span>
                        <span className="hidden sm:inline">Comentar</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onNavigateTab(post.category === 'Obra' || post.category === 'Recomendação' ? 'mestres' : 'mercado')
                      }
                      className="text-xs font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap px-2 py-2"
                    >
                      {post.category === 'Obra' || post.category === 'Recomendação'
                        ? 'Ver Mestres'
                        : 'Abrir Mercado'}
                    </button>
                  </div>

                  {/* Expandable comments */}
                  {isExpanded && (
                    <div className="bg-[#F8FAFC] border-t border-slate-100 px-4 sm:px-5 py-3.5 space-y-3">
                      {post.comments.length > 0 && (
                        <div className="space-y-3">
                          {post.comments.map((comment) => (
                            <div key={comment.id} className="text-sm">
                              <div className="flex items-center gap-1.5 text-xs">
                                <span className="font-semibold text-[#0F172A]">
                                  {comment.author}
                                </span>
                                <span aria-hidden="true" className="text-slate-400">
                                  ·
                                </span>
                                <span className="text-slate-500">{comment.location}</span>
                                <span aria-hidden="true" className="text-slate-400">
                                  ·
                                </span>
                                <span className="text-slate-500">{comment.timeAgo}</span>
                              </div>
                              <p className="text-slate-700 text-[13.5px] leading-relaxed mt-0.5">
                                {comment.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add comment input */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={commentDrafts[post.id] || ''}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSubmitComment(post.id);
                            }
                          }}
                          placeholder="Escreva uma recomendação ou comentário..."
                          className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10"
                        />
                        <button
                          type="button"
                          onClick={() => handleSubmitComment(post.id)}
                          className="min-h-[42px] min-w-[42px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white flex items-center justify-center transition-colors shrink-0"
                          aria-label="Enviar comentário"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Right contextual rail on desktop */}
        <aside className="hidden lg:block lg:col-span-4 space-y-4 sticky top-[76px]">
          <div className="bg-[#0F172A] text-white rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#10B981]">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-xs font-semibold">Ecossistema Protegido</span>
            </div>
            <h3 className="font-display text-lg font-bold leading-snug">
              Negócios em Luanda com tranquilidade real
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Compre com pagamento retido via Multicaixa Express, contrate mestres recomendados e
              agende transporte com tarifas transparentes.
            </p>
            <div className="pt-2 space-y-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => onNavigateTab('mercado')}
                className="w-full min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-[#F97316]" />
                Explorar Mercado (8% proteção)
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('mestres')}
                className="w-full min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors"
              >
                <Wrench className="w-4 h-4 text-[#F97316]" />
                Encontrar Mestres qualificados
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('transporte')}
                className="w-full min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors"
              >
                <Truck className="w-4 h-4 text-[#F97316]" />
                Calcular Frete em Luanda
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#F97316]" />
              Zonas mais ativas hoje
            </h3>
            <div className="space-y-2.5 text-xs text-slate-600">
              {[
                { zone: 'Camama', note: 'Eletricistas e obras residenciais' },
                { zone: 'Viana', note: 'Depósitos de cimento e carrinhas' },
                { zone: 'Kilamba', note: 'Energia solar e canalização' },
                { zone: 'Corimba', note: 'Tintas e acabamentos costeiros' },
                { zone: 'Talatona', note: 'Ferramentas e carpintaria fina' },
              ].map((item) => (
                <div
                  key={item.zone}
                  className="flex items-center justify-between py-1 border-b border-slate-100 last:border-b-0"
                >
                  <span className="font-semibold text-[#0F172A]">{item.zone}</span>
                  <span className="text-slate-500 text-right">{item.note}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Create Post Modal */}
      <ModalSheet
        open={newPostOpen}
        onClose={() => setNewPostOpen(false)}
        title="Nova Publicação na Comunidade"
        subtitle="Partilhe dicas, dúvidas ou recomende profissionais em Angola"
      >
        <form onSubmit={handleCreatePostSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="post-author" className="block text-xs font-semibold text-[#0F172A] mb-1">
                O seu nome
              </label>
              <input
                id="post-author"
                type="text"
                value={postAuthor}
                onChange={(e) => setPostAuthor(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A]"
                placeholder="Ex.: Ana Domingos"
              />
            </div>
            <div>
              <label htmlFor="post-location" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Bairro / Zona
              </label>
              <select
                id="post-location"
                value={postLocation}
                onChange={(e) => setPostLocation(e.target.value as LuandaLocation)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
              >
                {LUANDA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0F172A] mb-1.5">Assunto</span>
            <div className="flex flex-wrap gap-2">
              {(['Recomendação', 'Dica', 'Obra', 'Negócios'] as PostCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPostCategory(cat)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                    postCategory === cat
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="post-content" className="block text-xs font-semibold text-[#0F172A] mb-1">
              Mensagem
            </label>
            <textarea
              id="post-content"
              rows={4}
              value={postContent}
              onChange={(e) => {
                setPostContent(e.target.value);
                if (postError) setPostError('');
              }}
              placeholder="Ex.: Alguém conhece um bom canalizador em Talatona para instalar uma bomba de água?"
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A] resize-none"
            />
            {postError && <p className="text-xs text-red-600 mt-1">{postError}</p>}
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm transition-colors"
          >
            Publicar na Comunidade
          </button>
        </form>
      </ModalSheet>
    </div>
  );
}
