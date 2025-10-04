import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

// we are creating a new instance of our react query or tanstack query and we will wrap our whole app inside it

// const queryClient = new QueryClient({
//   defaultOptions:{
//     queries:{
//       staleTime: 1000 * 60 // If we want to be cached it after 1 minute
//     }
//   }
// });



// staleTime: The time in milliseconds after data is considered stale

// If set to Infinity, the data will never be considered stale.

// If set to a function, the function will be executed with the query to compute a staleTime. and it defaults to 0.



const queryClient = new QueryClient();




createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>
);

/* 


json-server package helps us to test , To test react-query , we are going to need some apis as well

it helps us to create some mock apis from our json data 
 


JSON Server is a 

  - Node.js-based tool that allows developers to quickly 
  set up a mock RESTful API using a simple JSON file as a data source


  -  It is particularly useful for front-end development, prototyping, and testing

  -  as it eliminates the need for a full-fledged backend during these phases.

  - It also provides GET, POST, PUT ,PATCH,DELETE http request , so sample we can make a post request and we can add a new post inside of arrays of posts


*/

/*

Now we see how we can change our data or make post request by using something called mutation in react-query

*/