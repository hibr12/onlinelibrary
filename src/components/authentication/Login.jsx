import AccountForm from "./AccountForm";

export default function Login({ onAccount }) {
  return <AccountForm action="login" onAccount={onAccount} />;
}
