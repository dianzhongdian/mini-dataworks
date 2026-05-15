import { useEffect, useState } from "react";
import { Alert, Button, Card, ConfigProvider, Flex, Layout, Space, Tag, Typography } from "antd";
import { ApiOutlined, DatabaseOutlined, NodeIndexOutlined, PlayCircleOutlined, ReloadOutlined } from "@ant-design/icons";

type HealthResponse = {
  status: string;
  service: string;
};

type HealthState =
  | { status: "loading" }
  | { status: "ok"; data: HealthResponse }
  | { status: "error"; message: string };

const API_BASE_URL = "http://localhost:8000";

export function App() {
  const [health, setHealth] = useState<HealthState>({ status: "loading" });

  async function loadHealth() {
    setHealth({ status: "loading" });

    try {
      const response = await fetch(`${API_BASE_URL}/health`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as HealthResponse;
      setHealth({ status: "ok", data });
    } catch (error) {
      setHealth({
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  useEffect(() => {
    void loadHealth();
  }, []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#2563eb",
          borderRadius: 6,
          fontSize: 14,
        },
      }}
    >
      <Layout className="app-shell">
        <Layout.Header className="app-header">
          <Flex align="center" justify="space-between" gap={16}>
            <Space size={12}>
              <DatabaseOutlined className="brand-icon" />
              <Typography.Title level={3} className="brand-title">
                mini-dataworks
              </Typography.Title>
            </Space>
            <Button icon={<ReloadOutlined />} onClick={loadHealth}>
              刷新
            </Button>
          </Flex>
        </Layout.Header>

        <Layout.Content className="app-content">
          <section className="workspace">
            <div>
              <Typography.Title level={2}>数据开发工作台</Typography.Title>
              <Typography.Paragraph className="subtitle">
                先跑通前后端联调，再逐步加入数据源、SQL 任务、DAG 编排和调度实例。
              </Typography.Paragraph>
            </div>

            <div className="status-panel">
              {health.status === "loading" && <Alert message="正在连接后端服务" type="info" showIcon />}
              {health.status === "ok" && (
                <Alert
                  message="后端服务已连接"
                  description={`${health.data.service} 返回 ${health.data.status}`}
                  type="success"
                  showIcon
                />
              )}
              {health.status === "error" && (
                <Alert
                  message="后端服务暂不可用"
                  description={`请确认 FastAPI 已在 ${API_BASE_URL} 启动。错误：${health.message}`}
                  type="error"
                  showIcon
                />
              )}
            </div>

            <div className="feature-grid">
              <Card>
                <Space direction="vertical" size={10}>
                  <Tag icon={<ApiOutlined />} color="blue">
                    Phase 1
                  </Tag>
                  <Typography.Title level={4}>API 联通</Typography.Title>
                  <Typography.Text>前端通过 HTTP 调用后端 `/health` 接口。</Typography.Text>
                </Space>
              </Card>
              <Card>
                <Space direction="vertical" size={10}>
                  <Tag icon={<DatabaseOutlined />} color="green">
                    Next
                  </Tag>
                  <Typography.Title level={4}>数据源管理</Typography.Title>
                  <Typography.Text>下一步实现第一个完整的增删改查功能。</Typography.Text>
                </Space>
              </Card>
              <Card>
                <Space direction="vertical" size={10}>
                  <Tag icon={<NodeIndexOutlined />} color="purple">
                    Later
                  </Tag>
                  <Typography.Title level={4}>DAG 编排</Typography.Title>
                  <Typography.Text>用任务依赖理解有向无环图和调度顺序。</Typography.Text>
                </Space>
              </Card>
            </div>

            <Button type="primary" icon={<PlayCircleOutlined />} size="large">
              创建 SQL 任务
            </Button>
          </section>
        </Layout.Content>
      </Layout>
    </ConfigProvider>
  );
}
