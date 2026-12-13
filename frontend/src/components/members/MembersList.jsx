import React from "react";
import "./MembersList.css";

 export default function MembersList() {
  const members=[
    {member: "asinake",title:"dertogada"},
     {member: "mahilet",title:"fikr eske mekabr"},
      {member: "menge",title:"ke admas bashager"},
      {member: "rahel",title:"emegua "},
     {member: "dagmawi",title:"oromia"},
      {member: "zelalem",title:"tikustat"},
  ]
  return (
      <>
      <h4>memebers who are currently using books from our website</h4>
    <ul className="members-list">
      {members.map((member2, index) => (
        <li key={index}>
         name: {member2.member} 
          <br/>
          title: {member2.title}</li>
      ))}
    </ul>
    </>
  );
}

