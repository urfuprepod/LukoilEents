import { Flex, Radio, Typography } from "antd";

const StandartTItle = () => {
    return (
        <Flex
            align="center"
            justify="space-between"
            style={{ marginBottom: 10 }}
        >
            <span></span>
            {/* <Typography.Title style={{ margin: "0 0 0 36px" }}>
                {standartNames[standartStatus.variant]} норма на{" "}
                {standartStatus.date.split(".").at(-1)} год
            </Typography.Title>
            <Radio.Group
                onChange={(e) => setStandartVariant(e.target.value)}
                value={standartStatus.variant}
            >
                {Object.entries(standartNames).map(([key, value]) => (
                    <Radio.Button key={key} value={key}>
                        {value}
                    </Radio.Button>
                ))}
            </Radio.Group> */}
        </Flex>
    );
};

export default StandartTItle;
