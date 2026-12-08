import { useState } from "react";
import type { BusinessEntityDto } from "../global";

interface EntityTreeNodeProps {
  entity: BusinessEntityDto;
  level?: number;
  selectedKey: string | null;
  onSelect: (entity: BusinessEntityDto, key: string) => void;
  nodeKey: string;
}

function EntityTreeNode({ entity, level = 0, selectedKey, onSelect, nodeKey }: EntityTreeNodeProps) {
  const [expanded, setExpanded] = useState(level < 2);

  const childGroups = Object.entries(entity.children ?? {}).filter(
    ([, list]) => Array.isArray(list) && list.length > 0
  );
  const hasChildren = childGroups.length > 0;
  const isSelected = selectedKey === nodeKey;

  return (
    <div style={{ marginLeft: level > 0 ? 18 : 0, borderLeft: level > 0 ? "1px solid #d0d7de" : "none", paddingLeft: level > 0 ? 10 : 0 }}>
      <div
        onClick={() => onSelect(entity, nodeKey)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "5px 8px",
          borderRadius: 4,
          cursor: "pointer",
          background: isSelected ? "#ddf4ff" : level === 0 ? "#f6f8fa" : "transparent",
          fontWeight: level === 0 || isSelected ? 600 : 400,
        }}
      >
        <span
          onClick={(e) => {
            if (hasChildren) {
              e.stopPropagation();
              setExpanded((prev) => !prev);
            }
          }}
          style={{ width: 14, display: "inline-block", textAlign: "center", color: "#57606a" }}
        >
          {hasChildren ? (expanded ? "▾" : "▸") : "•"}
        </span>
        <span
          style={{
            fontSize: 11,
            padding: "1px 6px",
            borderRadius: 10,
            background: "#ddf4ff",
            color: "#0969da",
            fontWeight: 600,
          }}
        >
          {entity.type}
        </span>
        <span>{entity.name}</span>
        <span style={{ color: "#57606a", fontSize: 12 }}>({entity.id})</span>
      </div>

      {expanded && hasChildren && (
        <div style={{ marginTop: 2 }}>
          {childGroups.map(([relationName, children]) => (
            <div key={relationName} style={{ marginTop: 4 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#57606a", marginLeft: 18, marginBottom: 2 }}>
                {relationName} ({children.length})
              </div>
              {children.map((child, idx) => {
                const childKey = `${nodeKey}/${relationName}/${child.type}:${child.id}:${idx}`;
                return (
                  <EntityTreeNode
                    key={childKey}
                    entity={child}
                    level={level + 1}
                    selectedKey={selectedKey}
                    onSelect={onSelect}
                    nodeKey={childKey}
                  />
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface EntityTreeProps {
  entity: BusinessEntityDto | null;
  selectedKey: string | null;
  onSelect: (entity: BusinessEntityDto, key: string) => void;
}

export default function EntityTree({ entity, selectedKey, onSelect }: EntityTreeProps) {
  if (!entity) {
    return (
      <div style={{ color: "#57606a", padding: 16, fontSize: 14 }}>
        Select a row from the search results above to view its full object hierarchy.
      </div>
    );
  }

  return (
    <div style={{ padding: 8 }}>
      <EntityTreeNode
        entity={entity}
        level={0}
        selectedKey={selectedKey}
        onSelect={onSelect}
        nodeKey={`${entity.type}:${entity.id}`}
      />
    </div>
  );
}
