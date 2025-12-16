import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {


 





  return (
    <>
    <h1 className="main-topic">Welcome to Hibr Library</h1>

    <p>
    <b>
      {
      `
       hibr library is your digital gateway to knowledge, culture, and imagination.Here you’ll find a carefully curated
       collection of fictional stories that spark creativity and transport you into new worlds,timeless Holy Bibles that 
       nurture faith and reflection, and a wide range of academic books to support study, research, and lifelong learning.
       Hibr Library is designed to be more than just a bookshelf — it is a space where wisdom, entertainment, and scholarship
       come together. Whether you are a student seeking resources, a reader exploring literature, or someone looking for spiritual
       guidance, Hibr Library offers a welcoming environment where every page opens the door to discovery and growth.
       `
       }
       </b>
  </p>
    <div className="home-container">
      
      <br />
      {/* <div className="shelf-images">
         <img src={"shelf.jpg"} alt="the image not found" className="shelf1" />
        <img src={"shalf3.jpg"} alt="the image not found" className="shelf2" />
      </div> */}
      
  
      <marquee behavour="alternate"  width="80%" direction="left">
        <h1 className="slogan">Plant the seed of learning, and watch your success grow!!!</h1>
      </marquee>
      
    </div>

      <br />  

      <h2>chioce the type of books to read in which catagory do you want you can gget religious academical and different fiction books that can meet your prefer</h2>
      <div className="bookimage">
        

           
           <p className="bookimage">
            
            <Link to="/religious">
            
  <button className="button1">
    
  <h1>holy bible books</h1>
    
  </button>
</Link>
 <Link to="/academic">
 <button className="button2">
   <h1>accademic books</h1>
   
    
  </button>
</Link>
 <Link to="/books">
 <button className="button3">
   <h1>fiction book</h1>
    
    
  </button>
</Link>

            
           </p>
           </div>
           <h1>up comming services</h1>
           <br />
           <h4>
            for the future not only books we will  try to give   access about differnt movies,audio musics,videos musics,funny and relaxing thing and also differnt fly papers like jornals
            i order to satisfy you in our website when you visit our website what you should remeber is you can get different things that can impact your life posetivelly 
           </h4>

           <div className="up-comming-images">
            
            <h2>movie galleries</h2>
             <h4>here you can get differnt ovies based on your interest what you want amharic and other auropian mmovies </h4>
            <br /><br />
            <img src={"gallery.jpg"} alt="the image not found" />
            <img src={"gallry2.jpg"} alt="the image not found" />
            <img src={"gallery 3.jpg"} alt="the image not found" />
           
            <h2>different relaxing and funny videos</h2>
            <h4>her you can get differnt short vidoes that can fun and teach you based on different life experiance  </h4>
            <br /><br />
            <img src={"vidio1.jpg"} alt="the image not foud" />
            <img src={"vidios3.jpg"} alt="the image not found" />
            
            <h2>ancient and modern amazing audio musics</h2>
            <h4>her you can visit our differnt modern and acient audio musics inoreder to relax your self when you are free</h4>
            <br /><br />
            <img src={"audio1.jpg"} alt="the image not found" />
            <img src={"audio2.jpg"} alt="the image not found" />
            <img src={"audio3.jpg"} alt="the image not found" />
           </div>

       
    
    </>
  );
}


