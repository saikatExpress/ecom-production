import { ClockCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Card, Typography } from "antd";
import useTitle from "../../../hooks/useTitle";

const { Title } = Typography;

const IncompleteOrder = () => {
    // Hook
    useTitle("Incomplete Order");

    return (
        <>
            <Breadcrumb
                items={[
                    { title: "Dashboard" },
                    { title: "Orders" },
                    { title: "Incomplete Order" },
                ]}
                style={{ marginBottom: 16 }}
            />

            <Card
                title={
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <ClockCircleOutlined style={{ color: "#faad14" }} />
                        <Title level={4} style={{ margin: 0 }}>
                            Incomplete Order List
                        </Title>
                    </div>
                }
            >
                {/* Incomplete Order Content */}
            </Card>
        </>
    );
};

export default IncompleteOrder;
