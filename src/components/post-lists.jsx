import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addPost, fetchPosts, fetchTags } from "../api/api.js";

const PostList = () => {
  // a state value for maintaining page no
  const [page, setPage] = useState(1);

  /*
    
    - yeh query basically GET request ke liye hai, jo saare posts fetch karegi

    - react-query ke through hum apne server se data mangva rahe hain

    - aur ye apne aap caching bhi handle karega (data ko memory mein save rakhta hai)
  
  */

  const {
    data: postData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["posts", { page }],

    // queryKey ek unique naam hai - react-query isko use karke decide karta hai  ki konsi query cache se deni hai aur konsi ko dobara fetch karna hai

    // now query function which fetches post for particular page

    queryFn: () => fetchPosts(page),

    // queryFn: actual function jo server se posts nikal kar laayega (promise return karega)

    // gcTime:0, // If we cached some data , if we have a stale time over here ,

    //if gc time is zero , it will never be cached , it will forever remain stale

    /*

    gcTime : The time in milliseconds that unused/inactive cache data remains in memory. 
    
    When a query's cache becomes unused or inactive, that cache data will be garbage collected after this duration. 
    
    When different garbage collection times are specified, the longest one will be used.
  
    Setting it to Infinity will disable garbage collection.

    */

    // refetchInterval: 1000 * 5 // If set to a number, the query will continuously refetch at this frequency in milliseconds.

    staleTime: 1000 * 60 * 5
  });

  // doosri query jo sirf tags ko fetch krne ke liye hai ismein bhi same concept: ek unique queryKey aur ek fetch function

  const { data: tagsData } = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
    staleTime: Infinity,
  });

  /*

  -  QueryClient se humein react-query ka internal client milta hai 
    
     - iski help se hum apni queries ko manually control kar sakte hain

     - jaise invalidate karna (cache ko outdated mark karna) ya refetch trigger karna
  
  */

  const QueryClient = useQueryClient();

  // useMutation hum POST/PUT/DELETE type requests ke liye use karte hain  basically jab humein data change karna ho backend pe

  const {
    mutate,
    isError: isPostError,
    isPending,
    // error: postError,
    reset,
  } = useMutation({
    mutationFn: addPost,

    /*

    mutationFn woh function hai jo actually POST request karega server pe (addPost) and we need to provide post data to add a particular post with it

     
    onMutate tab chalta hai jab mutation trigger hoti hai but server response aane se pehle

    iska use optimistic updates ke liye hota hai (hum pehle UI ko update kar dein, baad mein server sync kare)
    
    */

    onMutate: () => {
      return { id: 1 };

      // jo bhi return karte ho yaha se, woh context ke through onError ya onSuccess mein milta hai
    },

    /*

     onSuccess: jab mutation successfully complete ho jati hai server pe

     ab hum chahte hain ki "posts" wali query fresh data lekar aaye isliye hum posts query ko invalidate karte hain


     props passed to onSuccess: 
        
       - context
       - data which has been returned
       - our variables jo humne pass krein( data for creating/adding a post)
       
    */

    onSuccess: () => {
      QueryClient.invalidateQueries({
        queryKey: ["posts"],
        exact: true,
        // exact true matlab sirf yahi query invalidate hogi, na ki sub-queries

        // predicate:(query) => query.queryKey[0] === "posts" && query.queryKey[1].page >= 2
      });
    },

    // now queries were refreshed and updated here: because it will invalidate all query with posts key inside of it

    // for queryKey:["posts",{page:1}] in case of pagination it only invalidate query for page1

    // onError: agar mutation fail ho jaye toh isme handle kar sakte ho

    // onSettled: success ho ya error dono mein chalega (jaise finally block in JS)
  });

  // useMutation  will provide more functions and variables to us : further baad mein padh lenge

  // ye function tab chalega jab form submit hoga (naya post create karna hai)

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const postTitle = formData.get("title");

    // Each tag has a separate checkbox, but we need to collect them into one array

    // Build an array of all selected tags (checkboxes that are checked/on)

    const tags = Array.from(formData.keys()).filter(
      (key) => formData.get(key) === "on"
    );

    if (!tags || !postTitle) return;

    // mutate call karte waqt actual data dena zaroori hai yaha hum naya post bhej rahe hain: {id, title, tags}

    mutate({ id: postData?.data?.length + 1, title: postTitle, tags });

    // form reset karna so that naya input dene ke liye clean ho jaye

    e.target.reset();
  };

  /*

  Note: Jab hum ek naya post add karte hain , toh woh immediately UI pe show nahi hota
     
     - we made a mutation in data here 
     - but it shows that this has gone stale
     - if we need to refetch it , we need to invalidate the data


  Reason: react-query cache use karta hai. Naya post add toh ho gaya, but cache purana data dikhata hai

  Isliye humein manually posts query ko invalidate karna padta hai taaki woh server se fresh data la sake
  
  */

  return (
    <div className="container">
      {/* ui for adding the post to our lists of posts */}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter your post.."
          className="postbox"
          name="title" // we can use this name inside formData
        />

        {/* now some checkboxes which show us all tags inside of our data*/}

        <div className="tags">
          {tagsData?.map((tag) => {
            return (
              <div key={tag}>
                <input
                  type="checkbox"
                  name={tag} // name hi humare FormData ka key banega
                  id={tag}
                />
                <label htmlFor={tag}>{tag}</label>
              </div>
            );
          })}
        </div>

        <button>Post</button>
      </form>

      {/* Agar loading chal rahi hai ya mutation pending hai */}
      {isLoading && isPending && <p>Loading...</p>}

      {/* Agar posts fetch karte waqt error aaya */}
      {isError && <p>{error?.message}</p>}

      {/* 
       
       Agar post add karte waqt error aaya, toh message show hoga

          - aur click karne par reset() call hoga jo error state ko reset karega

      */}

      {isPostError && <p onClick={() => reset()}>Unable to post</p>}

      <div className="pages">
        {/*
          
           This button moves to the previous page. 

           It decreases the current page number by 1, but never goes below 0 
           (if already at 0, it stays there).
           
        */}

        <button
          onClick={() => setPage((oldPage) => Math.max(oldPage - 1, 0))}
          disabled={!postData?.prev}
        >
          previous Page
        </button>
        <span>{page}</span>
        <button
          onClick={() => setPage((oldPage) => oldPage + 1)}
          disabled={!postData?.next}
        >
          Next Page
        </button>
      </div>

      {/* 

    Now see how to implement pagination 

       - means for fetched all the posts for particular page 

       - and query which fetched all posts , instantly cache data for that respective page

    - If I click on next page, it's fetching the next page data and other page data will be cached here but we want to keep them fresh for sometime

    */}

      {/* Finally saare posts list karke show karenge */}

      {postData?.data.map((post) => {
        return (
          <div key={post.id}>
            <div>{post.title}</div>
            {post.tags.map((tag) => {
              return <span key={tag}>{tag}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};

export default PostList;

/*

Note for future (Pagination):
   
   - if we have to implement pagination in fetching posts , so we have to pass the current page in querykey to fetch the posts from that page

   example: queryKey: ["posts", { page: 1 }]


    - it creates a unique query for that particular page and this helps react query for caching the data uniquely for that particular page

*/

/*


- Cache = data that React Query stores in memory after fetching from server. (taaki baar-baar fetch na karna pade)

- Fresh = data jo abhi-abhi fetch hua hai, bilkul updated.


- Stale = React Query ka default assumption: “jo data abhi cache mein hai, woh outdated ho sakta hai”.


Means: 
   
   - the moment query data comes from server → React Query puts it in cache → marks it stale immediately (by default).

   Why?
      
      - Because React Query doesn’t assume your server data stays valid forever.

      - Even if it was fetched 1 second ago, server pe shayad update aa gaya ho.

      That’s why stale data = "usable but maybe outdated".


------------------------------------------------

What happens step by step?
   
   1. First fetch:
      
       - useQuery runs → server se data fetch → cache mein store

       - UI instantly show karega cached data
       - BUT React Query marks it as stale right away
    
   
    2. Next time component mounts (or you refocus tab, etc.):
       
       - React Query dekhta hai: "Oh, cache mein data hai but stale hai → let’s refetch in background."

       - User ko immediately purana (cached) data dikhata hai

       - Saath hi server se naya data fetch karke update kar deta hai.

    
    3. When you add/edit something (mutation):
       
       - Mutation ke baad data stale ho gaya → invalidateQueries() bolega: "Go fetch fresh data."

       - React Query fetchPosts dubara call karega → cache update → UI fresh dikhayega


*/
