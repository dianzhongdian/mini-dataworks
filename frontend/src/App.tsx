import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  ConfigProvider,
  Flex,
  Form,
  Input,
  InputNumber,
  Layout,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
  type TableProps,
} from "antd";
import {
  ApiOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DatabaseOutlined,
  DeleteOutlined,
  EditOutlined,
  ExperimentOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

type HealthResponse = {
  status: string;
  service: string;
};

type HealthState =
  | { status: "loading" }
  | { status: "ok"; data: HealthResponse }
  | { status: "error"; message: string };

type DataSourceType = "mysql" | "postgresql" | "hive";

type DataSource = {
  id: number;
  name: string;
  type: DataSourceType;
  host: string;
  port: number;
  database: string;
  username: string;
  description: string;
  created_at: string;
  updated_at: string;
};

type DataSourceFormValues = {
  name: string;
  type: DataSourceType;
  host: string;
  port: number;
  database: string;
  username: string;
  description?: string;
};

type ConnectionTestResult = {
  success: boolean;
  message: string;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

const DATA_SOURCE_TYPES: Array<{
  label: string;
  value: DataSourceType;
  defaultPort: number;
  color: string;
}> = [
  { label: "MySQL", value: "mysql", defaultPort: 3306, color: "blue" },
  { label: "PostgreSQL", value: "postgresql", defaultPort: 5432, color: "green" },
  { label: "Hive", value: "hive", defaultPort: 10000, color: "purple" },
];

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown };

    if (typeof body.detail === "string") {
      return body.detail;
    }

    if (Array.isArray(body.detail) && body.detail.length > 0) {
      const firstError = body.detail[0] as { msg?: string };
      return firstError.msg ?? `HTTP ${response.status}`;
    }
  } catch {
    return `HTTP ${response.status}`;
  }

  return `HTTP ${response.status}`;
}

function getTypeMeta(type: DataSourceType) {
  return DATA_SOURCE_TYPES.find((item) => item.value === type) ?? DATA_SOURCE_TYPES[0];
}

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export function App() {
  const [form] = Form.useForm<DataSourceFormValues>();
  const [health, setHealth] = useState<HealthState>({ status: "loading" });
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [dataSourcesLoading, setDataSourcesLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingDataSource, setEditingDataSource] = useState<DataSource | null>(null);
  const [testingId, setTestingId] = useState<number | null>(null);

  const tableColumns = useMemo<TableProps<DataSource>["columns"]>(
    () => [
      {
        title: "名称",
        dataIndex: "name",
        key: "name",
        render: (_, record) => {
          const typeMeta = getTypeMeta(record.type);

          return (
            <Space direction="vertical" size={2}>
              <Space size={8}>
                <DatabaseOutlined className="table-name-icon" />
                <Typography.Text strong>{record.name}</Typography.Text>
              </Space>
              <Tag color={typeMeta.color}>{typeMeta.label}</Tag>
            </Space>
          );
        },
      },
      {
        title: "连接",
        key: "connection",
        render: (_, record) => (
          <Space direction="vertical" size={2}>
            <Typography.Text>
              {record.host}:{record.port}
            </Typography.Text>
            <Typography.Text type="secondary">{record.database}</Typography.Text>
          </Space>
        ),
      },
      {
        title: "用户",
        dataIndex: "username",
        key: "username",
      },
      {
        title: "说明",
        dataIndex: "description",
        key: "description",
        ellipsis: true,
        render: (value: string) => value || <Typography.Text type="secondary">-</Typography.Text>,
      },
      {
        title: "更新时间",
        dataIndex: "updated_at",
        key: "updated_at",
        width: 132,
        render: (value: string) => formatDate(value),
      },
      {
        title: "操作",
        key: "actions",
        width: 176,
        render: (_, record) => (
          <Space size={4}>
            <Tooltip title="测试连接">
              <Button
                aria-label="测试连接"
                icon={<ExperimentOutlined />}
                loading={testingId === record.id}
                onClick={() => void handleTestConnection(record.id)}
              />
            </Tooltip>
            <Tooltip title="编辑">
              <Button aria-label="编辑" icon={<EditOutlined />} onClick={() => openEditModal(record)} />
            </Tooltip>
            <Popconfirm
              title="删除数据源"
              description={`确认删除 ${record.name}？`}
              okText="删除"
              cancelText="取消"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleDelete(record.id)}
            >
              <Tooltip title="删除">
                <Button aria-label="删除" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [testingId],
  );

  async function loadHealth() {
    setHealth({ status: "loading" });

    try {
      const data = await apiRequest<HealthResponse>("/health");
      setHealth({ status: "ok", data });
    } catch (error) {
      setHealth({
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  async function loadDataSources() {
    setDataSourcesLoading(true);

    try {
      setDataSources(await apiRequest<DataSource[]>("/api/data-sources"));
    } catch (error) {
      message.error(error instanceof Error ? error.message : "加载数据源失败");
    } finally {
      setDataSourcesLoading(false);
    }
  }

  async function refreshWorkspace() {
    await Promise.all([loadHealth(), loadDataSources()]);
  }

  function openCreateModal() {
    setEditingDataSource(null);
    form.setFieldsValue({
      name: "",
      type: "mysql",
      host: "127.0.0.1",
      port: 3306,
      database: "",
      username: "",
      description: "",
    });
    setModalOpen(true);
  }

  function openEditModal(dataSource: DataSource) {
    setEditingDataSource(dataSource);
    form.setFieldsValue({
      name: dataSource.name,
      type: dataSource.type,
      host: dataSource.host,
      port: dataSource.port,
      database: dataSource.database,
      username: dataSource.username,
      description: dataSource.description,
    });
    setModalOpen(true);
  }

  async function handleSubmit() {
    const values = await form.validateFields();
    const payload = {
      ...values,
      description: values.description ?? "",
    };

    setSubmitting(true);

    try {
      if (editingDataSource) {
        await apiRequest<DataSource>(`/api/data-sources/${editingDataSource.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        message.success("数据源已更新");
      } else {
        await apiRequest<DataSource>("/api/data-sources", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        message.success("数据源已创建");
      }

      setModalOpen(false);
      await loadDataSources();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "保存数据源失败");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(dataSourceId: number) {
    try {
      await apiRequest<void>(`/api/data-sources/${dataSourceId}`, {
        method: "DELETE",
      });
      message.success("数据源已删除");
      await loadDataSources();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "删除数据源失败");
    }
  }

  async function handleTestConnection(dataSourceId: number) {
    setTestingId(dataSourceId);

    try {
      const result = await apiRequest<ConnectionTestResult>(`/api/data-sources/${dataSourceId}/test`, {
        method: "POST",
      });
      message[result.success ? "success" : "warning"](result.message);
    } catch (error) {
      message.error(error instanceof Error ? error.message : "测试连接失败");
    } finally {
      setTestingId(null);
    }
  }

  function handleTypeChange(type: DataSourceType) {
    form.setFieldValue("port", getTypeMeta(type).defaultPort);
  }

  useEffect(() => {
    void refreshWorkspace();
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
            <Space size={8}>
              <Button icon={<ReloadOutlined />} onClick={() => void refreshWorkspace()}>
                刷新
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
                新建数据源
              </Button>
            </Space>
          </Flex>
        </Layout.Header>

        <Layout.Content className="app-content">
          <section className="workspace">
            <Flex className="workspace-heading" align="flex-start" justify="space-between" gap={16}>
              <div>
                <Typography.Title level={2}>数据源管理</Typography.Title>
                <Typography.Paragraph className="subtitle">
                  管理平台连接外部数据库所需的基础配置。
                </Typography.Paragraph>
              </div>
              <Tag className="phase-tag" color="green">
                Phase 2
              </Tag>
            </Flex>

            <div className="status-strip">
              <div className="status-item">
                <ApiOutlined />
                <span>API</span>
                {health.status === "ok" && (
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    已连接
                  </Tag>
                )}
                {health.status === "loading" && <Tag color="processing">检查中</Tag>}
                {health.status === "error" && (
                  <Tooltip title={health.message}>
                    <Tag icon={<CloseCircleOutlined />} color="error">
                      不可用
                    </Tag>
                  </Tooltip>
                )}
              </div>
              <div className="status-item">
                <DatabaseOutlined />
                <span>数据源</span>
                <strong>{dataSources.length}</strong>
              </div>
            </div>

            {health.status === "error" && (
              <Alert
                message="后端服务暂不可用"
                description={`请确认 FastAPI 已在 ${API_BASE_URL} 启动。错误：${health.message}`}
                type="error"
                showIcon
              />
            )}

            <Table<DataSource>
              rowKey="id"
              columns={tableColumns}
              dataSource={dataSources}
              loading={dataSourcesLoading}
              pagination={false}
              scroll={{ x: 880 }}
            />
          </section>
        </Layout.Content>
      </Layout>

      <Modal
        title={editingDataSource ? "编辑数据源" : "新建数据源"}
        open={modalOpen}
        okText={editingDataSource ? "保存" : "创建"}
        cancelText="取消"
        confirmLoading={submitting}
        onCancel={() => setModalOpen(false)}
        onOk={() => void handleSubmit()}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item
            label="名称"
            name="name"
            rules={[
              { required: true, message: "请输入数据源名称" },
              { max: 60, message: "名称不能超过 60 个字符" },
            ]}
          >
            <Input placeholder="analytics-mysql-dev" />
          </Form.Item>

          <Flex gap={12}>
            <Form.Item className="form-half" label="类型" name="type" rules={[{ required: true }]}>
              <Select options={DATA_SOURCE_TYPES.map(({ label, value }) => ({ label, value }))} onChange={handleTypeChange} />
            </Form.Item>
            <Form.Item
              className="form-half"
              label="端口"
              name="port"
              rules={[{ required: true, message: "请输入端口" }]}
            >
              <InputNumber min={1} max={65535} className="full-width" />
            </Form.Item>
          </Flex>

          <Form.Item label="Host" name="host" rules={[{ required: true, message: "请输入 Host" }]}>
            <Input placeholder="127.0.0.1" />
          </Form.Item>

          <Flex gap={12}>
            <Form.Item
              className="form-half"
              label="数据库"
              name="database"
              rules={[{ required: true, message: "请输入数据库名" }]}
            >
              <Input placeholder="analytics" />
            </Form.Item>
            <Form.Item
              className="form-half"
              label="用户名"
              name="username"
              rules={[{ required: true, message: "请输入用户名" }]}
            >
              <Input placeholder="developer" />
            </Form.Item>
          </Flex>

          <Form.Item label="说明" name="description" rules={[{ max: 200, message: "说明不能超过 200 个字符" }]}>
            <Input.TextArea rows={3} placeholder="用途、环境或负责人" />
          </Form.Item>
        </Form>
      </Modal>
    </ConfigProvider>
  );
}
