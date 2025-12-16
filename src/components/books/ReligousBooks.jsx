import React from "react";
import "./ReligousBooks.css";

export default function ReligousBooks() {
  const books = [
    { title: "Holy Bible ",  cover: "/mestaf-kdus.jpg",pos:"center",siz:"cover" ,herf:" https://www.wordproject.org/bibles/am/" },
    { title: "Book of Enoch / 1 Enoch", cover: "/book-of-encho.jpg",pos:"center",siz:"cover" ,herf:" https://www.bing.com/videos/riverview/relatedvideo?q=book+of+enoch+amharic+pdf&&mid=D783BC4BE21DFE3AEB4AD783BC4BE21DFE3AEB4A&FORM=VCGVRP" },
    { title: "Book of Adam & Eve",  cover: "/adam.png",pos:"center",siz:"cover" ,herf:"http://www.bibleplus.org/endoftime/First_Book_of_Adam_and_Eve.pdf " },
    { title: "Jubilees / Kufale",  cover: "/back-with-cross1.jpg",pos:"center",siz:"cover" ,herf:"https://archive.org/details/Metshafe-kufale_Ethiopian-Orthodox " },
    { title: "Book of Kings", cover: "/king.jpg",pos:"center",siz:"cover" ,herf:" https://en.wikipedia.org/wiki/Books_of_Kings" },
    { title: "Book of Hours / Sa'atat", cover: "/etan.jpg",pos:"center",siz:"cover" ,herf:" https://dn790000.ca.archive.org/0/items/TheBookOfHours/TheBookOfHours.pdf" },
    { title: "Deuterocanonical books of Ethiopian canon", cover: "/years-of-solitude.jpg",pos:"center",siz:"cover" ,herf:"https://www.euclid.int/papers/Anke%20Wanger%20-%20Canon%20in%20the%20EOTC.pdf " },
    { title: "Hymn of St. Mary",  cover: "/bibleimage.png",pos:"center",siz:"cover"  ,herf:"https://www.scribd.com/document/921773205/hymn-of-Saint-Mary "},
    { title: "The Homily of St. John", cover: "/sent1.jpg",pos:"center",siz:"cover" ,herf:" https://www.documentacatholicaomnia.eu/03d/0345-0407,_Iohannes_Chrysostomus,_Homilies_on_The_Gospel_Of_John,_EN.pdf" },
    { title: "The Book of Debre Markos",  cover: "/for-all.png",pos:"center",siz:"cover" ,herf:" https://www.debretsioneotc.org/Markos.pdf" },
    { title: "Fetha Negest – Canon Law Book", cover: "/rgib.jpg",pos:"center",siz:"cover" ,herf:"https://www.scribd.com/document/911949663/The-Fetha-Negest " },
    { title: "Spiritual Wisdom by the Church Fathers", cover: "/melayikt.jpg",pos:"center",siz:"cover" ,herf:" https://www.christianforums.com/data/attachment-files/2017/11/266269_14bc3907e3e69c1293a61b7b60f533f8.pdf" },
  ];


  return (
    <>
    <h1>holy bible books </h1>
    <p>
      <b>
      {`
    The Holy Bible is a sacred collection of books that offers spiritual guidance, 
    moral wisdom, and historical insight. It is divided into the Old and New Testaments, 
    containing stories of creation, prophecy, the life of Jesus Christ, and teachings that 
    have shaped faith and culture across generations. Revered by millions around the world, 
    the Bible continues to inspire reflection, devotion, and a deeper understanding of life’s purpose.
    `}
    </b>
    </p>
     <h4>you can access different holy bible books here</h4>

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
          </div>
          <a href={book.herf} style={{
            backgroundColor: "red"
          }}>view book</a>
        </div>
      ))}
         
         
    </div>
   
    </>
  );
}
