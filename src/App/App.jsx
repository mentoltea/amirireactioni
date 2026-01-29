import { useEffect, useState } from "react";
import * as React from "react";
// @ts-ignore
import { createRoot } from "react-dom/client";
import { getLastElement } from "../utils";

/**
 *
 * @param {{entrypath: string}} entrypath
 */
// @ts-ignore
function Entry({ entrypath, root_setter }) {
    const [EntryState, set_EntryState] = useState({
        done: false,
        success: false,
        path: entrypath,
        name: getLastElement(entrypath.split("/")),
        root_setter: root_setter,
    });

    useEffect(() => {
        // @ts-ignore
        window.fs_API
            .lstat(EntryState.path)
            .then((answer) => {
                set_EntryState((prev) => ({
                    ...prev,
                    done: true,
                    success: true,
                    stat: answer,
                }));
            })
            .catch((error) => {
                set_EntryState((prev) => ({
                    ...prev,
                    done: true,
                    success: false,
                    error: error,
                }));
            });
    }, [EntryState.path]);

    let padding = 8;
    if (EntryState.done) {
        if (!EntryState.success)
            return (
                <button
                    style={{
                        display: "flex",
                        padding: padding,
                        background: "#f69d9d",
                    }}
                >
                    <span
                        style={{
                            color: "white",
                            marginRight: "auto",
                            fontSize: 10,
                            textAlign: "left",
                        }}
                    >
                        {EntryState.error.message}
                    </span>
                    <span style={{ marginLeft: "auto", textAlign: "right" }}>
                        {EntryState.name}
                    </span>
                </button>
            );

        let type_prefix = "?";
        let color = "#E5E5E5";
        // @ts-ignore
        if (EntryState.stat.isD) {
            type_prefix = "D";
            color = "#a1d5efcf";
        }
        // @ts-ignore
        if (EntryState.stat.isF) type_prefix = "F";
        // @ts-ignore
        if (EntryState.stat.isS) type_prefix = "S";
        return (
            <button
                style={{ display: "flex", padding: padding, background: color }}
                onClick={() => {
                    if (EntryState.stat.isD) {
                        EntryState.root_setter((prev) => ({
                            ...prev,
                            done: false,
                            path: EntryState.path + "/",
                        }));
                    } else {
                        window.open(EntryState.path, "_blank");
                    }
                }}
            >
                <span
                    style={{
                        marginRight: "auto",
                        textAlign: "left",
                    }}
                >
                    {type_prefix}
                </span>
                <span
                    style={{
                        marginLeft: "auto",
                        textAlign: "right",
                    }}
                >
                    {EntryState.name}
                </span>
            </button>
        );
    }
    return (
        <div style={{ display: "flex", padding: padding }}>
            ! {EntryState.name}
        </div>
    );
}

/**
 *
 * @param {{basepath: string}} basepath
 */
export function Root({ basepath }) {
    const [RootState, set_RootState] = useState({
        done: false,
        path: basepath,
        update: 0,
    });

    const wrapper = (...args) => {
        set_RootState(args);
    };

    useEffect(() => {
        console.log(RootState.path);

        set_RootState((prev) => ({ ...prev, done: false }));

        if (RootState.path[0] == ".") {
            window.path_API.resolve(RootState.path).then((answer) => {
                set_RootState((prev) => ({
                    ...prev,
                    path: answer.replaceAll("\\", "/"),
                }));
            });
        }
        if (getLastElement(RootState.path) != "/") {
            set_RootState((prev) => ({ ...prev, path: prev.path + "/" }));
            return;
        }

        window.fs_API.getFiles(RootState.path).then((answer) => {
            set_RootState((prev) => ({
                ...prev,
                ...answer,
                done: true,
            }));
        });
    }, [RootState.path, RootState.update]);

    let panel = (
        <span style={{ display: "flex" }}>
            <button
                style={{ marginRight: "auto" }}
                onClick={() => {
                    let upper = "";
                    if (RootState.path[0] == "/") upper += "/";
                    RootState.path
                        .split("/")
                        .filter((s) => {
                            return s != "";
                        })
                        .filter((_, index, arr) => {
                            return index != arr.length - 1;
                        })
                        .map((piece, index) => {
                            upper += piece + "/";
                        });
                    if (RootState.path != "/") {
                        set_RootState((prev) => ({
                            ...prev,
                            path: upper,
                        }));
                    }
                }}
            >
                {".."}
            </button>
            <button
                style={{ marginLeft: "auto" }}
                onClick={() => {
                    set_RootState((prev) => ({
                        ...prev,
                        update: prev.update + 1,
                    }));
                }}
            >
                Reload
            </button>
        </span>
    );
    if (RootState.done) {
        panel = (
            <>
                {panel} <p>Number of elements: {RootState.files.length}</p>
            </>
        );
        if (RootState.success) {
            return (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        fontFamily: "monospace",
                    }}
                >
                    {panel}
                    {RootState.files.map((childpath) => {
                        return (
                            <Entry
                                key={childpath}
                                entrypath={RootState.path + childpath}
                                // @ts-ignore
                                root_setter={set_RootState}
                            />
                        );
                    })}
                </div>
            );
        } else {
            return (
                <>
                    {panel}
                    <h1>Error happened</h1>
                    <p>{RootState.error.message}</p>
                </>
            );
        }
    }

    return <></>;
}
