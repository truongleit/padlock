import { Alert, Button, Form, Input } from "antd";
import { Link } from "react-router";

import { useForgotPassword } from "@/features/auth/hooks";

export function ForgotPasswordForm() {
  const { mutate, isPending, isSuccess, error } = useForgotPassword();

  return (
    <Form<{ email: string }>
      layout="vertical"
      onFinish={({ email }) => mutate(email)}
    >
      {isSuccess && (
        <Alert
          type="success"
          title="If the account exists, a reset link has been sent."
          style={{ marginBottom: 16 }}
        />
      )}
      {error && (
        <Alert
          type="error"
          title={error.message}
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      <Form.Item
        name="email"
        label="Email"
        rules={[{ required: true, type: "email" }]}
      >
        <Input autoComplete="email" />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" block loading={isPending}>
          Send reset link
        </Button>
      </Form.Item>
      <Link to="/login">Back to login</Link>
    </Form>
  );
}
