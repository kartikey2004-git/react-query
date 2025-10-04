- Flow of Fetching & Adding Posts (React Query + Mutation)

```bash
1. Component Mounts
   |
   |--> useQuery(["posts"], fetchPosts)
   |       - Checks: "Do I already have posts in cache?"
   |          • Yes: return cached posts immediately
   |          • No: call fetchPosts() → server → return data → save in cache
   |
   |--> useQuery(["tags"], fetchTags)
           Same flow for tags
```


```bash
2. User Submits Form (adds new post)
   |
   |--> handleSubmit()
           - Collect title + selected tags
           - Call mutate({ id, title, tags })
   |
   |--> useMutation(addPost)
           - mutationFn = addPost() → POST to server
           - onMutate() runs before request (optional optimistic updates)
           - Server responds with success OR error
```


```bash
3. After Mutation Success
   |
   |--> onSuccess()
           - We don’t directly push new post into UI
           - Instead, we "invalidate" queryKey ["posts"]
           - Invalidate means: "This cached data is stale/outdated now"
   |
   |--> React Query automatically refetches fetchPosts()
           - Server returns updated list of posts (including new one)
           - Cache updates
           - UI auto re-renders with fresh data
```

```bash
4. Error Handling
   |
   |--> If fetchPosts fails → isError + error.message shows
   |--> If addPost fails → isPostError = true
           - We show "Unable to post"
           - Clicking on it → reset() clears mutation error state
```


