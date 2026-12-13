import AccountForm from "./AccountForm";

export default function Register({ onAccount }) {
  return <AccountForm action="register" onAccount={onAccount} />;
}
