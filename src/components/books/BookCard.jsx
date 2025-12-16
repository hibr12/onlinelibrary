import React from "react";
import "./BookCard.css";

export default function BookCard() {
  const books = [
    { title: "DertoGada", author: "Yismake Worku", cover: "/Dertogada.jpg",pos:"center",siz:"cover",herf: " https://typicalethiopian.com/dertogada-%E1%8B%B4%E1%88%AD%E1%89%B6%E1%8C%8B%E1%8B%B3-free-amharic-book-pdf-review/#google_vignette" },
    { title: "Fikir Eske Mekabirt", author: "Haddis Alemayehu", cover: "/fikir-eske-mekabr.jpg",pos:"center",siz:"cover" ,herf: "https://typicalethiopian.com/fikir-eske-mekabir-%E1%8D%8D%E1%89%85%E1%88%AD-%E1%8A%A5%E1%88%B5%E1%8A%A8-%E1%88%98%E1%89%83%E1%89%A5%E1%88%AD-free-amharic-book-pdf-review/ "  },
    { title: "Oromay", author: "Baalu Girma", cover: "/oromia.jpg",pos:"center",siz:"cover" ,herf: "https://typicalethiopian.com/oromay-%E1%8A%A6%E1%88%AE%E1%88%9B%E1%8B%AD-free-amharic-book-pdf-review/ "  },
    { title: "Crime and Punishment", author: "Fyodor Dostoevsky", cover: "/Crime-and-Punishment.jpg",pos:"center",siz:"cover" ,herf: "https://www.gutenberg.org/ebooks/2554 " },
    { title: "One Hundred Years of Solitude", author: "Gabriel García Márquez", cover: "/one-hundred-years-of-solitude.jpg",pos:"center",siz:"cover"  ,herf: "https://ia803406.us.archive.org/32/items/OneHundredYearsOfSolitude_201710/One_Hundred_Years_of_Solitude.pdf "},
    { title: "The Stranger", author: "Albert Camus", cover: "/The-Stranger.jpg",pos:"center",siz:"cover" ,herf: "https://en.wikipedia.org/wiki/The_Stranger_(Camus_novel) " },
    { title: "Ke Amen Bashager", author: "Bewketu Seyoum", cover: "/keamen-bashader.jpg",pos:"center",siz:"cover" ,herf: "https://www.dirzon.com/Doc/Details/telegram%3Akaameene%20baashaagare%20-%20ba%60eweqatu%20seyume.pdf " },
    { title: "Sememen", author: "Sisay Negusu", cover: "/sememen.jpg",pos:"center",siz:"cover" ,herf: "https://typicalethiopian.com/sememen-%E1%88%B0%E1%88%98%E1%88%98%E1%8A%95-free-amharic-book-pdf-review/ " },
    { title: "Tikusat", author: "Sibhat Gebregziabher", cover: "/tikusat.jpg",pos:"center",siz:"cover" ,herf: "https://typicalethiopian.com/tikusat-%E1%89%B5%E1%8A%A9%E1%88%B3%E1%89%B5-free-amharic-book-pdf-review/ " },
    { title: "Emegua", author: "Alemayehu Wase", cover: "/emegua.jpg",pos:"center",siz:"cover" ,herf: "https://typicalethiopian.com/emegua-%E1%8A%A5%E1%88%98%E1%8C%93-free-amharic-book-pdf-review/ " },
    { title: "Yetekolefebet Kulf", author: "Mehret Debebe", cover: "/yetekolefebet-kulf.jpg",pos:"center",siz:"cover"  ,herf: "https://typicalethiopian.com/yeteqolefebet-kulf-%E1%8B%A8%E1%89%B0%E1%89%86%E1%88%88%E1%8D%88%E1%89%A0%E1%89%B5-%E1%89%81%E1%88%8D%E1%8D%8D-free-pdf-download-book-review/ "},
    { title: "Ke Admas Bashager", author: "Baalu Girma", cover: "/ke-admas-bashager.jpg",pos:"center",siz:"cover" ,herf: "https://typicalethiopian.com/keadmas-bashager-%E1%8A%A8%E1%8A%A0%E1%8B%B5%E1%88%9B%E1%88%B5-%E1%89%A3%E1%88%BB%E1%8C%88%E1%88%AD-pdf-book-review/ " },
  ];


  return (
    <>
    <h1>Fiction books </h1>
    <p>
      <b>
      {`
    Fiction Books open the door to imagination, creativity, and storytelling. 
    They transport readers into new worlds, introduce unforgettable characters, 
    and explore themes of love, adventure, mystery, and human experience. Through 
    fiction, readers can escape reality, reflect on life, and discover fresh perspectives 
    that inspire both thought and emotion. At Hibr Library, our collection of fiction is designed 
    to entertain, enrich, and spark curiosity for readers of all ages.
    `}
    </b>
    </p>
     <h4>you can access different Fiction books here</h4>

    <div className="books-container">
      {books.map((book, index1) => (
        <div
          key={index1}
          className="book-card"
          style={{
  backgroundImage: `url(${book.cover})`,
  backgroundPosition: book.pos,
  backgroundSize: book.siz,
  
}}

        >
          <div className="overlay">
            
            <h3>{book.title}</h3>
            <p>{book.author}</p>
          </div>
          <a href= {book.herf} style={{
            backgroundColor:"red"
          }} className="book-view" >view book</a>
        </div>
        
      ))}
         
         
    </div>
   
    </>
  );
}
