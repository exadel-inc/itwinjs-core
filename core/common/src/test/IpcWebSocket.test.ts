/*---------------------------------------------------------------------------------------------
* Copyright (c) Bentley Systems, Incorporated. All rights reserved.
* See LICENSE.md in the project root for license terms and full copyright notice.
*--------------------------------------------------------------------------------------------*/

import { Logger } from "@itwin/core-bentley";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IpcWebSocket, IpcWebSocketBackend, IpcWebSocketFrontend, IpcWebSocketMessage, IpcWebSocketTransport, unwrapIpcInvokeReturn } from "../core-common";

describe("IpcWebSocketBackend", () => {
  afterEach(() => {
    IpcWebSocket.receivers.clear();
    vi.restoreAllMocks();
  });

  it("logs an error and rejects the invoke when no IpcHandler is registered for the channel", async () => {
    // asynchronous loopback transport delivering every message to all receivers in this process
    IpcWebSocket.transport = {
      send: (message: IpcWebSocketMessage) => setTimeout(() => IpcWebSocket.receivers.forEach((receiver) => receiver({} as Event, message))),
    } as unknown as IpcWebSocketTransport;
    new IpcWebSocketBackend();
    const frontend = new IpcWebSocketFrontend();
    const logError = vi.spyOn(Logger, "logError").mockImplementation(() => { });

    const response = await frontend.invoke("itwin.unregistered", "doIt");

    expect(() => unwrapIpcInvokeReturn(response)).toThrow(/No IpcHandler registered for channel "itwin.unregistered"/);
    expect(logError).toHaveBeenCalledOnce();
    expect(logError.mock.calls[0][1]).toMatch(/forget to call register\(\)/);
  });
});
