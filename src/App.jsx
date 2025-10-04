import { useState } from "react";
import "./App.css";
import PostList from "./components/post-lists";
function App() {
  // console.log(data, isLoading,status);

  const [toggle, setToggle] = useState(true);

  return (
    <div>
      <h2 className="title">My Posts</h2>
      <button onClick={() => setToggle(!toggle)}>Toggle</button>

      {/* means when we toggle the postlist , then jabhi api call ho rhi hai to fetch the cached data by react query 
      
      
      what we want , we want to cache this data and we don't want to fetch posts or tags again  after toggle is done
      
      
      but it don't make sense for our posts , it makes sense for our tags because they are not changing forever*/}

      {toggle && <PostList />} 
    </div>
  );
}

export default App;



// API request by react-query

// queryKey is a unique key that we provide to each and every query so that we can identify it uniquely

// queryFn : where we will make asynchronous request or where we will fetch our api

// for more details , how it works out of box and what are all things that this contain - just go to docs

// fetching all posts , going to show how posts are cached , how can we add a post inside a list , we can add a pagination feature etc

/*------------------------------------ */

// power of react-query devtools :: npm i @tanstack/react-query-devtools

/*

   - we have completely exceptionally our dev tools in our app

   - seeing all the data inside it

      - showing you the current status
      - if it's a fresh data or a stale data ( means it cached the data when it became outdated )


*/
