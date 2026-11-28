import { Card, Col, Row, Statistic, Table, Tag, Typography } from "antd";
import { Link } from "react-router";

import { useAuditLogs } from "@/features/audit/hooks";
import type { AuditAction, AuditLog } from "@/features/audit/types";
import { useUsers } from "@/features/users/hooks";
import type { AccountStatus } from "@/lib/api/types";
import { actionColor } from "@/pages/cms/AuditPage";

// limit: 1 because only the list's `total` is needed.
function UserCount({
  title,
  status,
}: {
  title: string;
  status?: AccountStatus;
}) {
  const { data, isPending } = useUsers({ limit: 1, status });
  return (
    <Card>
      <Statistic title={title} value={data?.total} loading={isPending} />
    </Card>
  );
}

export function DashboardPage() {
  const { data, isPending } = useAuditLogs({ limit: 5 });

  return (
    <>
      <Typography.Title level={3}>Dashboard</Typography.Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <UserCount title="Users" />
        </Col>
        <Col xs={24} sm={8}>
          <UserCount title="Active" status="ACTIVE" />
        </Col>
        <Col xs={24} sm={8}>
          <UserCount title="Disabled" status="DISABLED" />
        </Col>
      </Row>
      <Card
        title="Recent admin actions"
        extra={<Link to="/audit">View all</Link>}
      >
        <Table<AuditLog>
          rowKey="id"
          size="small"
          loading={isPending}
          dataSource={data?.data}
          pagination={false}
          scroll={{ x: "max-content" }}
          columns={[
            {
              title: "Time",
              dataIndex: "createdAt",
              render: (iso: string) => new Date(iso).toLocaleString(),
            },
            { title: "Admin", dataIndex: "adminEmail" },
            {
              title: "Action",
              dataIndex: "action",
              render: (a: AuditAction) => <Tag color={actionColor[a]}>{a}</Tag>,
            },
            { title: "Target user", dataIndex: "targetUserId" },
          ]}
        />
      </Card>
    </>
  );
}
