import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "of";
  const other = { of: (..._items: unknown[]) => "public" };
  return <>
    <Client
      direct={Array.of(<span>{value}</span>)}
      bracket={Array["of"](<span>{value}</span>)}
      parenthesized={(Array['of'])(<span>{value}</span>)}
      later={Array.of(<span>public</span>, <span>{value}</span>)}
      nested={Array.of({ slot: [<span>{value}</span>] })}
      spread={Array.of(...[<span>{value}</span>])}
      nestedCall={Array.of(["public"].map(() => <span>{value}</span>))}
      mapper={Array.from(["public"], () => Array.of(<span>{value}</span>))}
      attribute={<div title={Array.of(<span>{value}</span>)} />}
      scalar={Array.of(value)}
      multiple={Array.of(<span>{value}</span>, <span>{process.env.PRIVATE_OTHER}</span>)}
      clean={Array.of(<span>public</span>)}
      empty={Array.of()}
      callback={Array.of(() => <span>{value}</span>)}
      functionValue={Array.of(function () { return <span>{value}</span>; })}
      discarded={Array.of((<span>{value}</span>, <span>public</span>))}
      dynamic={Array[method](<span>{value}</span>)}
      concatenated={Array["o" + "f"](<span>{value}</span>)}
      other={other.of(<span>{value}</span>)}
      otherBracket={other["of"](<span>{value}</span>)}
    />
    <Client {...{ slots: Array.of(<span>{value}</span>) }} />
    <Client>{Array.of(<span>{value}</span>)}</Client>
  </>;
}
