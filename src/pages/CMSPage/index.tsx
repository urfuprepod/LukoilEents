import { BigLoader } from "../../components/UI";
import { DatePicker, Flex, } from "antd";
import { RcFile } from "antd/es/upload";
import { useState } from "react";
import { ISpItem } from "entities/Positions/types";
import { RestInstanse } from "../../app/axiosInstance";
import { getAuth } from "helpers/getAuth";
import dayjs from "dayjs";
import "moment/locale/ru";
import { loadPrices } from "entities/CMS/api";
import {  ObjectSelect } from "../../entities/CMS/components";
import { CalculateRecomendation } from "../../components/Widgets/CMS";
import { CallbackButton, FlexInLine, HurricaneFile } from "shared/components";
import { rtkHooks } from "app/store";

dayjs.locale("ru");

const CmsPage = () => {
    const [fileList, setFileList] = useState<RcFile[]>([]);
    const [object, setObject] = useState<ISpItem | null>(null);

    const { data: spItems, isLoading } = rtkHooks.useGetSpQuery(undefined);
    const objects = spItems ?? [];

    const [valueDate, setValueDate] = useState<dayjs.Dayjs | null>();

    async function sendFile() {
        const formData = new FormData();
        formData.append("file", fileList[0]);
        await RestInstanse.post("/fin-report/claim_ats", formData, getAuth());
    }

    function onChangeObject(objectId: number | null) {
        if (objectId === null) {
            return setObject(null);
        }
        const found = objects.find((item) => item.Id === objectId);
        if (!found) return;
        setObject(found);
    }

    function onChangeDate(date: dayjs.Dayjs | null) {
        if (date === null) {
            return setValueDate(date);
        }

        setValueDate(
            dayjs()
                .set("year", date.year())
                .set("month", date.month())
                .set("date", date.date())
        );
    }

    async function onLoadPrices() {
        if (!valueDate) return;
        let actualMonth = String(
            valueDate.month() === 11 ? 1 : valueDate.month() + 1
        );
        if (actualMonth.length === 1) actualMonth = `0${actualMonth}`;
        const date = `${valueDate.year()}-${actualMonth}-${valueDate.date()}`;
        await loadPrices(date, object?.Id ?? 0);
    }

    return (
        <Flex vertical gap={30}>
            <h1>Панель администратора</h1>
            {isLoading ? (
                <BigLoader />
            ) : (
                <>
                    <Flex gap={20} flex={1} vertical>
                        <h3>Загрузить файл в систему</h3>
                        <Flex gap={15} align="center">
                            <HurricaneFile
                                fileList={fileList}
                                modifiedFileList={setFileList}
                            />

                            <CallbackButton
                                disabled={!fileList.length}
                                onClick={sendFile}
                            >
                                Отправить
                            </CallbackButton>
                        </Flex>

                        <Flex vertical gap={20}>
                            <h3>Скачать цены</h3>
                            <FlexInLine gap={15} align="center">
                                <ObjectSelect
                                    objects={objects}
                                    object={object}
                                    onChangeObject={onChangeObject}
                                />

                                <DatePicker
                                    placeholder="Выберите дату"
                                    value={valueDate ? dayjs(valueDate) : null}
                                    format={"DD.MM.YYYY"}
                                    onChange={onChangeDate}
                                    onReset={() => setValueDate(null)}
                                    className="date-picker"
                                />
                            </FlexInLine>
                        </Flex>
                        <CallbackButton
                            onClick={onLoadPrices}
                            disabled={!(object && valueDate)}
                        >
                            Скачать цены
                        </CallbackButton>

                        <CalculateRecomendation objects={objects} />
                        {/* <DownloadExcel /> */}
                    </Flex>
                </>
            )}
        </Flex>
    );
};

export default CmsPage;
