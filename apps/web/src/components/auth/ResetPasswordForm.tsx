import { Alert, App, Button, Form, Input } from "antd";
import { Link, useLocation, useNavigate } from "react-router";

import { useResetPassword } from "@/features/auth/hooks";

interface ResetValues {
  newPassword: string;
  confirm: string;
}

export function ResetPasswordForm() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  // The token sits in the hash so it never reaches a server or its logs.
  const token = new URLSearchParams(useLocation().hash.slice(1)).get("token");
  const { mutateAsync, isPending, error } = useResetPassword();

  if (!token) {
    return (
      <>
        <Alert
          type="error"
          title="This reset link is invalid."
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Link to="/forgot-password">Request a new reset link</Link>
      </>
    );
  }

  return (
    <Form<ResetValues>
      layout="vertical"
      onFinish={async ({ newPassword }) => {
        await mutateAsync({ token, newPassword });
        message.success("Password updated. Log in with your new password.");
        navigate("/login", { replace: true });
      }}
    >
      {error && (
        <Alert
          type="error"
          title={error.message}
          description={
            <Link to="/forgot-password">Request a new reset link</Link>
          }
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      <Form.Item
        name="newPassword"
        label="New password"
        extra="12 to 128 characters"
        rules={[{ required: true, min: 12, max: 128 }]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirm"
        label="Confirm password"
        dependencies={["newPassword"]}
        rules={[
          { required: true },
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || value === getFieldValue("newPassword")
                ? Promise.resolve()
                : Promise.reject(new Error("Passwords don't match")),
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" block loading={isPending}>
          Set new password
        </Button>
      </Form.Item>
      <Link to="/login">Back to login</Link>
    </Form>
  );
}
