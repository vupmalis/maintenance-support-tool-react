import { useEffect, useState } from "react";
import type { BusinessEntityDto, DataSourceInfo, EntityAction, SearchOption } from "./global";
import EntityTree from "./components/EntityTree";

export default function App() {
  const [dataSources, setDataSources] = useState<DataSourceInfo[]>([]);
  const [searchOptions, setSearchOptions] = useState<SearchOption[]>([]);
  const [selectedOptionName, setSelectedOptionName] = useState<string>("");
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [results, setResults] = useState<BusinessEntityDto[]>([]);
  const [selectedRowKey, setSelectedRowKey] = useState<string | null>(null);
  const [hierarchy, setHierarchy] = useState<BusinessEntityDto | null>(null);
  const [selectedTreeNode, setSelectedTreeNode] = useState<BusinessEntityDto | null>(null);
  const [selectedTreeKey, setSelectedTreeKey] = useState<string | null>(null);
  const [actions, setActions] = useState<EntityAction[]>([]);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingTree, setLoadingTree] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!window.javaBridge) {
      setError("javaBridge is not available. Run inside the JavaFX desktop shell.");
      return;
    }
    try {
      const raw = window.javaBridge.getSearchOptions();
      const parsed = JSON.parse(raw) as { searchOptions?: SearchOption[]; error?: string };
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      const options = parsed.searchOptions ?? [];
      setSearchOptions(options);
      if (options.length > 0) {
        selectOption(options[0]);
      }
      const dsRaw = window.javaBridge.getDataSources();
      const dsParsed = JSON.parse(dsRaw) as { dataSources?: DataSourceInfo[]; error?: string };
      if (!dsParsed.error) {
        setDataSources(dsParsed.dataSources ?? []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load search options");
    }
  }, []);

  const selectOption = (option: SearchOption) => {
    setSelectedOptionName(option.name);
    const defaults: Record<string, string> = {};
    for (const p of option.searchParameters ?? []) {
      defaults[p.name] = p.defaultValue ?? "";
    }
    setParamValues(defaults);
    setResults([]);
    setSelectedRowKey(null);
    setHierarchy(null);
    setSelectedTreeNode(null);
    setSelectedTreeKey(null);
    setError(null);
  };

  const activeOption = searchOptions.find((o) => o.name === selectedOptionName);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!window.javaBridge || !activeOption) return;

    setLoadingSearch(true);
    setError(null);
    setSelectedRowKey(null);
    setHierarchy(null);
    setSelectedTreeNode(null);
    setSelectedTreeKey(null);
    try {
      const raw = window.javaBridge.search(activeOption.name, JSON.stringify(paramValues));
      const parsed = JSON.parse(raw) as { results?: BusinessEntityDto[]; error?: string };
      if (parsed.error) {
        setError(parsed.error);
        setResults([]);
      } else {
        setResults(parsed.results ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleSelectRow = (row: BusinessEntityDto) => {
    const key = `${row.type}:${row.id}`;
    setSelectedRowKey(key);
    if (!window.javaBridge) return;

    setLoadingTree(true);
    setError(null);
    try {
      const raw = window.javaBridge.getEntityHierarchy(row.type, row.id);
      const parsed = JSON.parse(raw) as { entity?: BusinessEntityDto; error?: string };
      if (parsed.error) {
        setError(parsed.error);
        setHierarchy(null);
        setSelectedTreeNode(null);
        setSelectedTreeKey(null);
      } else {
        const root = parsed.entity ?? null;
        setHierarchy(root);
        setSelectedTreeNode(root);
        setSelectedTreeKey(root ? `${root.type}:${root.id}` : null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load object hierarchy");
    } finally {
      setLoadingTree(false);
    }
  };

  const refreshDataSources = () => {
    if (!window.javaBridge) return;
    const raw = window.javaBridge.getDataSources();
    const parsed = JSON.parse(raw) as { dataSources?: DataSourceInfo[]; error?: string };
    if (parsed.error) {
      setError(parsed.error);
    } else {
      setDataSources(parsed.dataSources ?? []);
    }
  };

  const handleConnect = (name: string) => {
    if (!window.javaBridge) return;
    setError(null);
    const parsed = JSON.parse(window.javaBridge.connectDataSource(name)) as { error?: string };
    if (parsed.error) setError(parsed.error);
    refreshDataSources();
  };

  const handleDisconnect = (name: string) => {
    if (!window.javaBridge) return;
    setError(null);
    const parsed = JSON.parse(window.javaBridge.disconnectDataSource(name)) as { error?: string };
    if (parsed.error) setError(parsed.error);
    refreshDataSources();
  };

  useEffect(() => {
    setActionMessage(null);
    if (!window.javaBridge || !selectedTreeNode) {
      setActions([]);
      return;
    }
    try {
      const parsed = JSON.parse(window.javaBridge.getActionsForEntityType(selectedTreeNode.type)) as {
        actions?: EntityAction[];
        error?: string;
      };
      setActions(parsed.error ? [] : (parsed.actions ?? []));
    } catch {
      setActions([]);
    }
  }, [selectedTreeNode]);

  const handleExecuteAction = (action: EntityAction) => {
    if (!window.javaBridge || !selectedTreeNode) return;
    const parsed = JSON.parse(
      window.javaBridge.executeAction(selectedTreeNode.type, selectedTreeNode.id, action.name)
    ) as { message?: string; error?: string };
    if (parsed.error) {
      setError(parsed.error);
    } else {
      setActionMessage(parsed.message ?? `Executed ${action.name}`);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", fontFamily: "system-ui, sans-serif", color: "#1f2328" }}>
      {/* Connections Section */}
      <div style={{ padding: "8px 16px", borderBottom: "1px solid #d0d7de", background: "#ffffff", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#57606a" }}>Connections:</span>
        {dataSources.length === 0 ? (
          <span style={{ fontSize: 12, color: "#57606a" }}>No data sources configured</span>
        ) : (
          dataSources.map((ds) => (
            <div
              key={ds.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 8px",
                borderRadius: 6,
                border: "1px solid #d0d7de",
                background: "#f6f8fa",
                fontSize: 12,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: ds.connected ? "#1a7f37" : "#8c959f",
                  display: "inline-block",
                }}
              />
              <span style={{ fontWeight: 600 }}>{ds.name}</span>
              <span style={{ color: "#57606a" }}>({ds.type})</span>
              <button
                type="button"
                onClick={() => handleConnect(ds.name)}
                disabled={ds.connected}
                style={{
                  padding: "2px 8px",
                  borderRadius: 4,
                  border: "1px solid #1a7f37",
                  background: ds.connected ? "#eaeef2" : "#1a7f37",
                  color: ds.connected ? "#8c959f" : "#ffffff",
                  cursor: ds.connected ? "default" : "pointer",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                Connect
              </button>
              <button
                type="button"
                onClick={() => handleDisconnect(ds.name)}
                disabled={!ds.connected}
                style={{
                  padding: "2px 8px",
                  borderRadius: 4,
                  border: "1px solid #cf222e",
                  background: !ds.connected ? "#eaeef2" : "#cf222e",
                  color: !ds.connected ? "#8c959f" : "#ffffff",
                  cursor: !ds.connected ? "default" : "pointer",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                Disconnect
              </button>
            </div>
          ))
        )}
      </div>

      {/* Top: Search Options Tabs & Required Fields */}
      <div style={{ padding: "10px 16px 12px", borderBottom: "1px solid #d0d7de", background: "#f6f8fa" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, borderBottom: "1px solid #d0d7de", marginBottom: 10 }}>
          {searchOptions.map((opt) => {
            const isActive = opt.name === selectedOptionName;
            return (
              <button
                key={opt.name}
                type="button"
                onClick={() => selectOption(opt)}
                style={{
                  padding: "6px 14px",
                  border: "1px solid",
                  borderColor: isActive ? "#d0d7de #d0d7de #ffffff" : "transparent",
                  borderTopLeftRadius: 6,
                  borderTopRightRadius: 6,
                  marginBottom: -1,
                  background: isActive ? "#ffffff" : "transparent",
                  color: isActive ? "#1f2328" : "#57606a",
                  fontWeight: isActive ? 600 : 500,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {opt.name}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearch} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>

          {(activeOption?.searchParameters ?? []).map((param) => (
            <label key={param.name} style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, fontWeight: 600 }}>
              <span>
                {param.title || param.name} <span style={{ color: "#cf222e" }}>*</span>
              </span>
              <input
                type={param.type === "number" ? "number" : "text"}
                required
                value={paramValues[param.name] ?? ""}
                onChange={(e) => setParamValues((prev) => ({ ...prev, [param.name]: e.target.value }))}
                style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #d0d7de", minWidth: 160 }}
              />
            </label>
          ))}

          <button
            type="submit"
            disabled={loadingSearch || !activeOption}
            style={{
              padding: "7px 16px",
              borderRadius: 6,
              border: "none",
              background: "#0969da",
              color: "#ffffff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {loadingSearch ? "Searching..." : "Search"}
          </button>
        </form>
        {error && (
          <div style={{ marginTop: 8, color: "#cf222e", fontSize: 13 }}>
            {error}
          </div>
        )}
      </div>

      {/* Middle: Search Results */}
      <div style={{ flex: "1 1 40%", overflow: "auto", borderBottom: "1px solid #d0d7de", padding: "8px 16px" }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
          Search Results ({results.length})
        </div>
        {results.length === 0 ? (
          <div style={{ color: "#57606a", fontSize: 13 }}>No results yet.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #d0d7de", color: "#57606a" }}>
                <th style={{ padding: "6px 8px" }}>ID</th>
                <th style={{ padding: "6px 8px" }}>Name</th>
                <th style={{ padding: "6px 8px" }}>Type</th>
                <th style={{ padding: "6px 8px" }}>Start Date</th>
                <th style={{ padding: "6px 8px" }}>End Date</th>
              </tr>
            </thead>
            <tbody>
              {results.map((row) => {
                const key = `${row.type}:${row.id}`;
                const isSelected = selectedRowKey === key;
                return (
                  <tr
                    key={key}
                    onClick={() => handleSelectRow(row)}
                    style={{
                      cursor: "pointer",
                      background: isSelected ? "#ddf4ff" : "transparent",
                      borderBottom: "1px solid #eaeef2",
                    }}
                  >
                    <td style={{ padding: "6px 8px" }}>{row.id}</td>
                    <td style={{ padding: "6px 8px", fontWeight: 500 }}>{row.name}</td>
                    <td style={{ padding: "6px 8px" }}>{row.type}</td>
                    <td style={{ padding: "6px 8px" }}>{row.startDate ?? "-"}</td>
                    <td style={{ padding: "6px 8px" }}>{row.endDate ?? "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Bottom: Object Tree + Properties */}
      <div style={{ flex: "1 1 45%", display: "flex", overflow: "hidden" }}>
        <div style={{ flex: "1 1 55%", overflow: "auto", padding: "8px 16px", borderRight: "1px solid #d0d7de" }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            Object Hierarchy {loadingTree ? "(Loading...)" : ""}
          </div>
          <EntityTree
            entity={hierarchy}
            selectedKey={selectedTreeKey}
            onSelect={(entity, key) => {
              setSelectedTreeNode(entity);
              setSelectedTreeKey(key);
            }}
          />
        </div>

        <div style={{ flex: "1 1 45%", overflow: "auto", padding: "8px 16px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            Properties {selectedTreeNode ? `— ${selectedTreeNode.name}` : ""}
          </div>
          {selectedTreeNode && actions.length > 0 && (
            <div style={{ marginBottom: 10, padding: "6px 8px", background: "#f6f8fa", borderRadius: 6, border: "1px solid #d0d7de" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#57606a", marginBottom: 4 }}>Actions</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {actions.map((act) => (
                  <button
                    key={act.name}
                    type="button"
                    title={act.toolTip || act.name}
                    onClick={() => handleExecuteAction(act)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 4,
                      border: "1px solid #0969da",
                      background: "#ffffff",
                      color: "#0969da",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {act.name}
                  </button>
                ))}
              </div>
              {actionMessage && (
                <div style={{ marginTop: 6, fontSize: 12, color: "#1a7f37" }}>{actionMessage}</div>
              )}
            </div>
          )}
          {!selectedTreeNode ? (
            <div style={{ color: "#57606a", fontSize: 13 }}>
              Select a node in the object hierarchy to view its properties.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 13 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {[
                    ["ID", selectedTreeNode.id],
                    ["Name", selectedTreeNode.name],
                    ["Type", selectedTreeNode.type],
                    ["Start Date", selectedTreeNode.startDate ?? "-"],
                    ["End Date", selectedTreeNode.endDate ?? "-"],
                  ].map(([k, v]) => (
                    <tr key={String(k)} style={{ borderBottom: "1px solid #eaeef2" }}>
                      <td style={{ padding: "4px 8px", fontWeight: 600, color: "#57606a", width: "35%" }}>{k}</td>
                      <td style={{ padding: "4px 8px", wordBreak: "break-word" }}>{String(v ?? "")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {Object.keys(selectedTreeNode.attributes ?? {}).length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#57606a", marginBottom: 4 }}>Attributes</div>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      {Object.entries(selectedTreeNode.attributes).map(([k, v]) => (
                        <tr key={k} style={{ borderBottom: "1px solid #eaeef2" }}>
                          <td style={{ padding: "4px 8px", fontWeight: 600, color: "#57606a", width: "35%" }}>{k}</td>
                          <td style={{ padding: "4px 8px", wordBreak: "break-word" }}>{v === null || v === undefined ? "" : String(v)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {Object.entries(selectedTreeNode.details ?? {}).map(([detailName, detailMap]) => (
                <div key={detailName}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#57606a", marginBottom: 4 }}>{detailName}</div>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      {Object.entries(detailMap ?? {}).map(([k, v]) => (
                        <tr key={k} style={{ borderBottom: "1px solid #eaeef2" }}>
                          <td style={{ padding: "4px 8px", fontWeight: 600, color: "#57606a", width: "35%" }}>{k}</td>
                          <td style={{ padding: "4px 8px", wordBreak: "break-word" }}>{v === null || v === undefined ? "" : String(v)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
