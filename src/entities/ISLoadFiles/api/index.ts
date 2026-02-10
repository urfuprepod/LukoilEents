import { ApiModule } from "shared/ApiModule";

export const uploadData = async (fileInstance: File | File[]) => {
    const formData = new FormData();
    if (Array.isArray(fileInstance)) {
        fileInstance.forEach((el) => {
            formData.append("file", el, el.name);
        });
    } else {
        formData.append("file", fileInstance, fileInstance.name);
    }

    const result = await ApiModule.post<undefined, FormData>(
        "/PnosFileUploading/files",
        formData
    );
};
