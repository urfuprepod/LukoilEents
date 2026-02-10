import { Flex } from "antd";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFetch } from "hooks";
import { BigLoader } from "components/UI";
import { ITemplate, Template, TemplateResponse } from "entities/ISGuide/types";
import {
    GuideTemlateListHeader,
    GuideTemplateHeader,
    GuideTemplateListItem,
} from "entities/ISGuide/components";
import { getTemplates } from "entities/ISGuide/api";
import TemplateModal from "widgets/ISGuide/TemplateModal";
import styles from "./styles.module.css";
import { useGuideChildrenCells } from "entities/ISGuide/helpers";
import { useFirstLoading } from "hooks/useFirstLoading";
import { useObserveRows } from "ExcelTable/helpers/hooks";

const BASE_INTERSECTION_LIMIT = 30;

const TemplateGuidePage = () => {
    const [data, setData] = useState<string>("");
    const [activeResources, setActiveResources] = useState<string[]>([]);
    const [limit, setLimit] = useState(0);

    const [activeTemplate, setActiveTemplate] = useState<
        Template | null | undefined
    >(undefined);

    const onCreateTemplate = () => {
        setActiveTemplate(null);
    };

    const {
        data: templates,
        trigger,
        isLoading,
    } = useFetch<ITemplate[], undefined>(getTemplates);

    const {
        isAllClosed,
        toggleChildren,
        replaceGlobalStatus,
        globalOpenStatus,
    } = useGuideChildrenCells(templates);

    const loading = useFirstLoading(isLoading);
    const ref = useRef<HTMLDivElement>(null);

    const { registerElement, inTrashHold } = useObserveRows(undefined, 0);

    useEffect(() => {
        if (templates?.length && inTrashHold) {
            setLimit((prev) => prev + 1);
        }
    }, [templates, inTrashHold]);

    const filteredTemplates = useMemo(() => {
        if (!templates?.length) return [];
        return templates.filter((template) => {
            const isStringOk =
                !data ||
                template.Position.toLowerCase().includes(data.toLowerCase());
            const templaMapParsed = template.Map.map(
                ({ EnergySourceName }) => EnergySourceName
            );
            const isResourcesOk =
                activeResources.length === 0 ||
                activeResources.some((res) => templaMapParsed.includes(res));
            return isResourcesOk && isStringOk;
        });
    }, [templates, data, activeResources]);

    return (
        <Flex vertical gap={25} className={styles.container}>
            <GuideTemplateHeader
                updateString={setData}
                trigger={trigger}
                activeResources={activeResources}
                onChangeResources={setActiveResources}
                callCreatingTemplate={onCreateTemplate}
            />

            <TemplateModal
                currentValue={activeTemplate}
                onCloseModal={(data?: TemplateResponse) => {
                    trigger();
                    setActiveTemplate(undefined);
                }}
            />

            <GuideTemlateListHeader
                closedStatus={isAllClosed}
                replaceStatus={replaceGlobalStatus}
            />

            <Flex ref={ref} vertical gap={10}>
                {loading ? (
                    <BigLoader />
                ) : (
                    <>
                        {(filteredTemplates ?? []).map((el, id) => (
                            <GuideTemplateListItem
                                template={el}
                                globalOpenStatus={globalOpenStatus}
                                key={id}
                                notIntersection={
                                    id >= limit * BASE_INTERSECTION_LIMIT
                                }
                                resourceFilter={activeResources}
                                dataFilter={data}
                                toggleChildren={toggleChildren}
                                onClick={setActiveTemplate}
                            />
                        ))}
                    </>
                )}
                <div
                    ref={(el) => registerElement(el, 0)}
                    style={{ width: "100%", height: 10 }}
                />
            </Flex>
        </Flex>
    );
};

export default TemplateGuidePage;
