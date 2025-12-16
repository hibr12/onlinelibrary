import React from "react";
import "./AcademicBooks.css";

export default function AcademicBooks() {
  const books = [
    { title: "general physics ",  cover: "/physics.png",pos:"center",siz:"cover", herf:"https://personal.tcu.edu/hdobrovolny/GenPhys_notes.pdf" },
    { title: "general biology", cover: "/biology.png",pos:"center",siz:"cover" , herf:"https://www.wcu.edu.et/FirstYearModule/GENERAL%20BIOLOGY%20module.pdf" },
    { title: "sychology",  cover: "/intelegens.jpg",pos:"center",siz:"cover" , herf:"https://www.infobooks.org/free-pdf-books/psychology/" },
    { title: "general chemistry",  cover: "/chemistry.jpg",pos:"center",siz:"cover" , herf:"https://tvami.web.cern.ch/docs/General_Chemistry_Book.pdf"  },
    { title: "English", cover: "/englidh3.jpg",pos:"center",siz:"cover" , herf:"https://drive.google.com/file/d/157GQrMctqSZFG98gBJre1L4ivsti3JwD/view" },
    { title: "internet of thing", cover: "/academic1.jpg",pos:"center",siz:"cover" , herf:"https://www.researchgate.net/publication/330425585_Internet_of_Things-IOT_Definition_Characteristics_Architecture_Enabling_Technologies_Application_Future_Challenges" },
    { title: "data analysis", cover: "/data-analysis.png",pos:"center",siz:"cover" , herf:"https://files.eric.ed.gov/fulltext/ED536788.pdf" },
    { title: "programing java",  cover: "/java2.jpg",pos:"center",siz:"cover" , herf:"https://drive.google.com/file/d/1TQwa6iLSPJyyvmimugZ4Nizc7qjc0psw/preview" },
    { title: "programing react", cover: "/react2.jpg",pos:"center",siz:"cover" , herf:"https://react-pdf.org/" },
    { title: "programing python",  cover: "/python3.jpg",pos:"center",siz:"cover" , herf:"https://www.stat.berkeley.edu/~spector/python.pdf" },
    { title: "geographical history", cover: "/history.png",pos:"center",siz:"cover" , herf:"https://hal.science/hal-03184670v1/file/History_Geo.pdf" },
    { title: "ethical education", cover: "/ethics3.jpg",pos:"center",siz:"cover" , herf:"https://www.researchgate.net/publication/383547698_Ethics_in_Education_Teaching_Moral_and_Ethical_Decision-Making" },
  ];


  return (
    <>
    <h1>Academic books </h1>
    <p>
      <b>
      {`
    Academic Books form the foundation of learning and research, 
    offering knowledge across diverse fields such as science, technology, 
    history, and the humanities. These works are designed to support students, 
    educators, and lifelong learners in their pursuit of understanding and discovery. 
    By providing reliable resources and scholarly insights, academic books empower 
    readers to expand their skills, deepen their studies, and contribute meaningfully to society.
    `}
    </b>
    </p>
     <h4>you can access different Academic books here</h4>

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
            backgroundColor:"red"
          }}>view book</a>
        </div>
        
      ))}
       
         
    </div>
   
    </>
  );
}
