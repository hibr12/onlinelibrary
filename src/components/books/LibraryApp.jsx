import React, { useState } from "react";
import MembersList from "./members/MembersList.jsx";
import IssueBook from "./bookIssue/IssueBook";
import ReturnBook from "./bookIssue/ReturnBook";
// import React, { useState } from "react";
// import MembersList from "./MembersList";
// import IssueBook from "./IssueBook";
// import ReturnBook from "./ReturnBook";
//vite-project3\src\components\members\MembersList.jsx
export default function LibraryApp() {
  const [members, setMembers] = useState([]);

  // Add new loan
  const handleIssue = ({ book, member }) => {
    setMembers([...members, { member, title: book }]);
  };

  // Remove loan when returned
  const handleReturn = ({ book, member }) => {
    setMembers(members.filter(
      (m) => !(m.member === member && m.title === book)
    ));
  };

  return (
    <div>
      <h1>Hibr Library</h1>
      <IssueBook onIssue={handleIssue} />
      <ReturnBook onReturn={handleReturn} />
      <MembersList members={members} />
    </div>
  );
}
