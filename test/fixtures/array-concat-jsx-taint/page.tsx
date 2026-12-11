import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "concat";
  const other = { concat: (..._items: unknown[]) => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>].concat()}
      direct={[].concat(<span>{value}</span>)}
      bracket={[]["concat"]([<span>{value}</span>])}
      parenthesized={(([])["concat"])(<span>{value}</span>)}
      later={[].concat(<span>public</span>, <span>{value}</span>)}
      nested={[].concat({ slot: [<span>{value}</span>] })}
      spread={[].concat(...[<span>{value}</span>])}
      receiverSpread={[...Array.of(<span>{value}</span>)].concat("public")}
      nestedCall={[].concat(Array.from([<span>{value}</span>]))}
      attribute={<div title={[].concat(<span>{value}</span>)} />}
      scalar={[].concat(value)}
      multiple={[<span>{value}</span>].concat(<span>{process.env.PRIVATE_OTHER}</span>)}
      clean={[<span>public</span>].concat(<span>public</span>)}
      empty={[].concat()}
      callback={[].concat(() => <span>{value}</span>)}
      functionValue={[].concat(function () { return <span>{value}</span>; })}
      discarded={[].concat((<span>{value}</span>, <span>public</span>))}
      dynamic={[][method](<span>{value}</span>)}
      concatenated={[]["con" + "cat"](<span>{value}</span>)}
      other={other.concat(<span>{value}</span>)}
      string={"public".concat(<span>{value}</span>)}
    />
    <Client {...{ slots: [].concat(<span>{value}</span>) }} />
    <Client>{[].concat(<span>{value}</span>)}</Client>
  </>;
}
