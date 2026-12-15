import { useQueryClient } from "@tanstack/react-query";
import {
  getGetCommunityPostQueryKey,
  getGetCommunityPostsQueryKey,
  type Post,
  useCreateComment,
  useCreateCommunityPost,
  useGetCommunityPost,
  useGetCommunityPosts,
} from "@workspace/api-client-react";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Button, Chip, ChipRow, Empty, Field, GUTTER, Header, Loading, Notice, Sheet, T } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";

// Same category values as the web app and database
const TOPICS = [
  { value: "hospital_reviews", label: "Hospital reviews" },
  { value: "symptoms", label: "Symptoms" },
  { value: "post_care", label: "Care and tips" },
];
const topicLabel = (v: string) => TOPICS.find((t) => t.value === v)?.label ?? v;

function ago(date: string) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (mins < 60) return mins < 1 ? "just now" : `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
const byline = (p: { authorName: string; authorCountry?: string | null; createdAt: string }) =>
  [p.authorCountry ? `${p.authorName} from ${p.authorCountry}` : p.authorName, ago(p.createdAt)].join(", ");

export default function CommunityScreen() {
  const [topic, setTopic] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);
  const { data, isLoading, isError, refetch } = useGetCommunityPosts({ category: topic || undefined });
  const posts = data?.posts ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <Header title="Community" back action={<Button label="Write" icon="edit-2" onPress={() => setWriting(true)} />}>
        <ChipRow>
          <Chip label="All" selected={!topic} onPress={() => setTopic("")} />
          {TOPICS.map((t) => <Chip key={t.value} label={t.label} selected={topic === t.value} onPress={() => setTopic(t.value)} />)}
        </ChipRow>
      </Header>
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}>
        {isLoading ? (
          <Loading />
        ) : isError ? (
          <Empty title="Posts didn't load" detail="Check your connection and try again." action={<Button label="Try again" onPress={() => refetch()} />} />
        ) : posts.length ? (
          posts.map((p) => <PostItem key={p.id} post={p} onPress={() => setOpenId(p.id)} />)
        ) : (
          <Empty title="No posts here yet" detail="Ask a question or share what worked for you." action={<Button label="Write a post" onPress={() => setWriting(true)} />} />
        )}
      </ScrollView>
      <PostSheet id={openId} onClose={() => setOpenId(null)} />
      <WriteSheet visible={writing} onClose={() => setWriting(false)} />
    </View>
  );
}

function PostItem({ post, onPress }: { post: Post; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.post, pressed && { backgroundColor: Colors.surfaceAlt }]}>
      <T v="small" color={Colors.primary} style={{ fontFamily: Fonts.medium }}>{topicLabel(post.category)}</T>
      <T v="item">{post.title}</T>
      <T muted numberOfLines={2}>{post.content}</T>
      <T v="small" muted style={{ marginTop: 4 }}>
        {byline(post)}
        {post.commentCount ? `, ${post.commentCount} ${post.commentCount === 1 ? "reply" : "replies"}` : ""}
      </T>
    </Pressable>
  );
}

function PostSheet({ id, onClose }: { id: number | null; onClose: () => void }) {
  const client = useQueryClient();
  const { data: post, isLoading, isError } = useGetCommunityPost(id ?? 0);
  const reply = useCreateComment();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const send = () => {
    if (!id) return;
    reply.mutate(
      { postId: id, data: { content: text.trim(), authorName: name.trim() } },
      {
        onSuccess: () => {
          setText("");
          client.invalidateQueries({ queryKey: getGetCommunityPostQueryKey(id) });
          client.invalidateQueries({ queryKey: getGetCommunityPostsQueryKey() });
        },
      },
    );
  };
  return (
    <Sheet visible={id !== null} title={post ? topicLabel(post.category) : "Post"} onClose={onClose}>
      {isLoading ? <Loading /> : null}
      {isError ? <Notice danger>This post didn't load. Close it and try again.</Notice> : null}
      {post ? (
        <>
          <View style={{ gap: 6 }}>
            <T v="heading">{post.title}</T>
            <T v="small" muted>{byline(post)}</T>
          </View>
          <T selectable>{post.content}</T>
          <View style={s.replies}>
            <T v="item">{post.comments.length ? "Replies" : "No replies yet"}</T>
            {post.comments.map((c) => (
              <View key={c.id} style={{ gap: 2 }}>
                <T>{c.content}</T>
                <T v="small" muted>{byline(c)}</T>
              </View>
            ))}
          </View>
          <Field label="Display name" value={name} onChangeText={setName} placeholder="A nickname is fine" maxLength={40} />
          <Field label="Your reply" value={text} onChangeText={setText} multiline maxLength={2000} />
          {reply.isError ? <Notice danger>Your reply wasn't posted. Try again.</Notice> : null}
          <Button label="Post reply" onPress={send} disabled={!text.trim() || !name.trim()} loading={reply.isPending} />
        </>
      ) : null}
    </Sheet>
  );
}

function WriteSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const client = useQueryClient();
  const create = useCreateCommunityPost();
  const [topic, setTopic] = useState(TOPICS[0].value);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const send = () =>
    create.mutate(
      { data: { title: title.trim(), content: content.trim(), category: topic, authorName: name.trim() } },
      {
        onSuccess: () => {
          setTitle("");
          setContent("");
          client.invalidateQueries({ queryKey: getGetCommunityPostsQueryKey() });
          onClose();
        },
      },
    );
  return (
    <Sheet visible={visible} title="Write a post" onClose={onClose}>
      <Notice>Posts are public. Leave out phone numbers, ID numbers and other private details.</Notice>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {TOPICS.map((t) => <Chip key={t.value} label={t.label} selected={topic === t.value} onPress={() => setTopic(t.value)} />)}
      </View>
      <Field label="Display name" value={name} onChangeText={setName} placeholder="A nickname is fine" maxLength={40} />
      <Field label="Title" value={title} onChangeText={setTitle} maxLength={120} />
      <Field label="Post" value={content} onChangeText={setContent} multiline maxLength={4000} />
      {create.isError ? <Notice danger>Your post wasn't published. Try again.</Notice> : null}
      <Button label="Publish" onPress={send} disabled={!title.trim() || !content.trim() || !name.trim()} loading={create.isPending} />
    </Sheet>
  );
}

const s = StyleSheet.create({
  post: { gap: 4, paddingVertical: 18, paddingHorizontal: GUTTER, marginHorizontal: -GUTTER, borderBottomWidth: 1, borderBottomColor: Colors.border },
  replies: { gap: 14, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 16 },
});
