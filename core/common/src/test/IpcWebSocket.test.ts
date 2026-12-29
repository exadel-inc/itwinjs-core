/*---------------------------------------------------------------------------------------------
* Copyright (c) Bentley Systems, Incorporated. All rights reserved.
* See LICENSE.md in the project root for license terms and full copyright notice.
*--------------------------------------------------------------------------------------------*/

import { Logger } from "@itwin/core-bentley";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IpcWebSocket, IpcWebSocketBackend, IpcWebSocketFrontend, IpcWebSocketMessage, IpcWebSocketTransport, unwrapIpcInvokeReturn } from "../core-common";

describe("IpcWebSocketBackend", () => {
  beforeEach(() => {
    // asynchronous loopback transport delivering every message to all receivers in this process
    IpcWebSocket.transport = {
      send: (message: IpcWebSocketMessage) => setTimeout(() => IpcWebSocket.receivers.forEach((receiver) => receiver({} as Event, message))),
    } as unknown as IpcWebSocketTransport;
  });

  afterEach(() => {
    IpcWebSocket.receivers.clear();
    vi.restoreAllMocks();
  });

  it("logs an error and rejects the invoke when no IpcHandler is registered for the channel", async () => {
    new IpcWebSocketBackend();
    const frontend = new IpcWebSocketFrontend();
    const logError = vi.spyOn(Logger, "logError").mockImplementation(() => { });

    const response = await frontend.invoke("itwin.unregistered", "doIt");

    expect(() => unwrapIpcInvokeReturn(response)).toThrow(/No IpcHandler registered for channel "itwin.unregistered"/);
    expect(logError).toHaveBeenCalledOnce();
    expect(logError.mock.calls[0][1]).toMatch(/forget to call register\(\)/);
  });

  it("replies with the handler result when an IpcHandler is registered for the channel", async () => {
    const backend = new IpcWebSocketBackend();
    backend.handle("itwin.registered", async (_event, methodName, ...args) => [methodName, ...args]);
    const frontend = new IpcWebSocketFrontend();
    const logError = vi.spyOn(Logger, "logError").mockImplementation(() => { });

    expect(await frontend.invoke("itwin.registered", "doIt", 1, 2)).toEqual(["doIt", 1, 2]);
    expect(logError).not.toHaveBeenCalled();
  });

  it("replies with the handler result when another backend in the process handles the channel", async () => {
    new IpcWebSocketBackend();
    const backend = new IpcWebSocketBackend();
    backend.handle("itwin.second-backend", async (_event, methodName) => new Promise((resolve) => setTimeout(() => resolve([methodName]), 10)));
    const frontend = new IpcWebSocketFrontend();
    const logError = vi.spyOn(Logger, "logError").mockImplementation(() => { });

    expect(await frontend.invoke("itwin.second-backend", "doIt")).toEqual(["doIt"]);
    expect(logError).not.toHaveBeenCalled();
  });
});
