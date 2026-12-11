import AccountForm from "./AccountForm";

export default function ForgotPassword({ onAccount }) {
  return <AccountForm action="reset" onAccount={onAccount} />;
}
