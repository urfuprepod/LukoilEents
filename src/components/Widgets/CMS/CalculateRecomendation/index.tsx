import { DatePicker, Flex, InputNumber } from "antd";
import React, { FC, useMemo, useState } from "react";
import { ObjectSelect } from "../../../../entities/CMS/components";
import { ISpItem } from "entities/Positions/types";
import dayjs from "dayjs";
import { isIRecomendation, Recomedation } from "entities/CMS/types";
import { recalulate } from "entities/CMS/api";
import { CallbackButton, FlexInLine } from "shared/components";

type Props = {
    objects: ISpItem[];
};

dayjs.locale("ru");

const CalculateRecomendation: FC<Props> = React.memo(({ objects }) => {
    const [data, setData] = useState<Recomedation>({
        object: null,
        valueDate: null,
        daysCount: 1,
    });

    const onChangeData = (
        key: keyof Recomedation,
        value: Recomedation[keyof Recomedation]
    ) => {
        setData((prev) => ({ ...prev, [key]: value }));
    };

    async function postData() {
        if (isIRecomendation(data)) {
            await recalulate(data);
        }
    }

    function onChangeObject(objectId: number | null) {
        if (objectId === null) {
            return onChangeData("object", null);
        }
        const found = objects.find((item) => item.Id === objectId);
        if (!found) return;
        onChangeData("object", found);
    }

    function onChangeDate(date: dayjs.Dayjs | null) {
        if (date === null) {
            return onChangeData("valueDate", null);
        }
        onChangeData(
            "valueDate",
            dayjs()
                .set("year", date.year())
                .set("month", date.month())
                .set("date", date.date())
        );
    }

    const isButtonDisabled = useMemo<boolean>(() => {
        return Object.values(data).some((el) => !el);
    }, [data]);

    return (
        <Flex vertical gap={20}>
            <h3>Пересчитать рекомендацию</h3>
            <FlexInLine align="center" gap={20}>
                <ObjectSelect
                    onChangeObject={onChangeObject}
                    objects={objects}
                    object={data.object}
                />
                <DatePicker
                    placeholder="Выберите дату"
                    value={data.valueDate ? dayjs(data.valueDate) : null}
                    format={"DD.MM.YYYY"}
                    onChange={onChangeDate}
                    onReset={() => onChangeData("valueDate", null)}
                    className="date-picker"
                />

                <InputNumber
                    value={data.daysCount}
                    onChange={(val: number | null) =>
                        onChangeData("daysCount", val)
                    }
                    min={1}
                />
            </FlexInLine>
            <CallbackButton disabled={isButtonDisabled} onClick={postData}>
                Отправить
            </CallbackButton>
        </Flex>
    );
});

export default CalculateRecomendation;
