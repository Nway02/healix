import { t } from "@/lib/i18n";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateComment, useCreateCommunityPost, useGetCommunityPost, useGetCommunityPosts } from "@workspace/api-client-react";
import { Clock, MessageCircle, Plus, Users } from "lucide-react";
import { Badge, Button, Card, Chip, Field, Input, PageTitle, Select, Sheet, Textarea } from "@/components/ui";
import { ago } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

const CATEGORIES = [{ value: "", label: "All" }, { value: "hospital_reviews", label: "Hospital reviews" }, { value: "symptoms", label: "Symptoms" }, { value: "post_care", label: "Care and tips" }];
const LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.label]));
/** Posts that came with the project as examples. They are not from real people, so the app says so. */
const EXAMPLES = new Set(["Best English-speaking hospitals in Seoul?", "My experience at Samsung Medical Center - positive review", "Skin rash - which department should I go to?", "NHIS enrollment tips for newcomers", "Post-appendectomy recovery tips in Korea", "Terrible experience with clinic near Hongdae", "Stomach pain for 3 days - should I be worried?", "Korean pharmacy tips - getting your prescription filled"]);

export default function Community() {
  const [category, setCategory] = useState("");
  const [writing, setWriting] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const { user } = useAuth();
  const [typedName, setName] = useState<string | null>(null);
  const name = typedName ?? user?.firstName ?? ""; // signed-in people start with their account name
  const [f, setF] = useState({ category: "hospital_reviews", title: "", content: "" });
  const posts = useGetCommunityPosts({ category: category || undefined });
  const create = useCreateCommunityPost();
  const qc = useQueryClient();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ data: { title: f.title.trim(), content: f.content.trim(), category: f.category, authorName: name.trim() || "Anonymous" } }, {
      onSuccess: () => { setWriting(false); setF((p) => ({ ...p, title: "", content: "" })); void qc.invalidateQueries({ queryKey: ["/api/community/posts"] }); },
    });
  };
  return (
    <div className="space-y-5 pb-5">
      <div className="px-5 pt-5">
        <PageTitle back title={t("Expat Health Community")} text={t("Share experiences, recommend doctors and help others navigate healthcare in Korea.")} />
        <Button className="mt-4 w-full" onClick={() => setWriting(true)}><Plus className="size-5" />{t("New Post")}</Button>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5">{CATEGORIES.map((c) => <Chip key={c.value} active={category === c.value} onClick={() => setCategory(c.value)}>{t(c.label)}</Chip>)}</div>
      <div className="space-y-3 px-5">
        {posts.isLoading ? <p className="text-muted-foreground">{t("Loading posts…")}</p> : posts.isError ? <Card className="p-5 text-center"><p className="mb-3">{t("Couldn't load posts.")}</p><Button variant="outline" onClick={() => posts.refetch()}>{t("Try again")}</Button></Card>
          : posts.data?.posts?.length ? posts.data.posts.map((p) => (
            <button key={p.id} type="button" onClick={() => setOpenId(p.id)} className="block w-full rounded-2xl border bg-card p-4 text-left shadow-lg shadow-primary/5">
              <span className="flex flex-wrap items-center gap-2"><Badge>{t(LABEL[p.category] ?? p.category)}</Badge>{EXAMPLES.has(p.title) && <Badge className="bg-amber-100 text-amber-900">{t("Example post")}</Badge>}<span className="flex items-center gap-1 text-[13px] text-muted-foreground"><Clock className="size-3.5" />{ago(p.createdAt)}</span></span>
              <span className="mt-2 block font-display text-[17px] font-bold leading-snug">{p.title}</span>
              <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{p.content}</span>
              <span className="mt-3 flex items-center justify-between border-t pt-3 text-sm font-medium"><span>{p.authorName}</span><span className="flex items-center gap-1.5 text-muted-foreground"><MessageCircle className="size-4" />{p.commentCount}<span className="sr-only"> replies</span></span></span>
            </button>
          )) : <Card className="p-8 text-center"><Users className="mx-auto mb-3 size-10 text-muted-foreground/50" /><p className="font-semibold">{t("No posts here yet")}</p></Card>}
      </div>
      <Sheet open={writing} onClose={() => setWriting(false)} title={t("Create a post")}>
        <form onSubmit={submit} className="space-y-4">
          <p className="rounded-xl bg-amber-100 p-3.5 text-sm leading-relaxed text-amber-950">{t("Anyone can read this. Leave out your full name, phone number and private health details.")}</p>
          <Field label={t("Display name")}><Input required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label={t("Category")}><Select value={f.category} onChange={set("category")}>{CATEGORIES.slice(1).map((c) => <option key={c.value} value={c.value}>{t(c.label)}</option>)}</Select></Field>
          <Field label={t("Title")}><Input required maxLength={120} value={f.title} onChange={set("title")} /></Field>
          <Field label={t("Details")}><Textarea required maxLength={3000} value={f.content} onChange={set("content")} className="min-h-40" /></Field>
          {create.isError && <p role="alert" className="text-sm text-destructive">{t("Couldn't publish it. Try again.")}</p>}
          <Button type="submit" className="w-full" disabled={create.isPending}>{create.isPending ? t("Publishing…") : t("Publish post")}</Button>
        </form>
      </Sheet>
      <Sheet open={openId !== null} onClose={() => setOpenId(null)} title={t("Post")}>{openId !== null && <Post id={openId} name={name} setName={setName} />}</Sheet>
    </div>
  );
}

function Post({ id, name, setName }: { id: number; name: string; setName: (n: string) => void }) {
  const { data: p, isLoading } = useGetCommunityPost(id);
  const add = useCreateComment();
  const qc = useQueryClient();
  const [text, setText] = useState("");
  if (isLoading) return <p className="text-muted-foreground">{t("Loading…")}</p>;
  if (!p) return <p>{t("Couldn't open this post. Close it and try again.")}</p>;
  const reply = (e: React.FormEvent) => {
    e.preventDefault();
    add.mutate({ postId: id, data: { content: text.trim(), authorName: name.trim() || "Anonymous" } }, { onSuccess: () => { setText(""); void qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/community/posts") }); } });
  };
  return (
    <div className="space-y-5">
      <div><div className="flex flex-wrap gap-2"><Badge>{t(LABEL[p.category] ?? p.category)}</Badge>{EXAMPLES.has(p.title) && <Badge className="bg-amber-100 text-amber-900">{t("Example post")}</Badge>}</div><h3 className="mt-2 text-xl font-bold leading-snug">{p.title}</h3><p className="mt-1 text-sm text-muted-foreground">{p.authorName}, {ago(p.createdAt)}</p></div>
      <p className="whitespace-pre-wrap break-words leading-relaxed">{p.content}</p>
      <div className="space-y-3 border-t pt-5">
        <h4 className="font-display font-bold">{!p.comments?.length ? t("No replies") : p.comments.length === 1 ? t("1 reply") : t("{n} replies", { n: p.comments.length })}</h4>
        {p.comments?.map((c) => <div key={c.id} className="rounded-xl bg-muted p-3.5"><p className="text-sm font-semibold">{c.authorName}</p><p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{c.content}</p></div>)}
      </div>
      <form onSubmit={reply} className="space-y-3">
        <Field label={t("Display name")}><Input required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={t("Your reply")}><Textarea required maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} /></Field>
        {add.isError && <p role="alert" className="text-sm text-destructive">{t("Couldn't post it. Try again.")}</p>}
        <Button type="submit" className="w-full" disabled={add.isPending}>{add.isPending ? t("Posting…") : t("Post reply")}</Button>
      </form>
    </div>
  );
}
