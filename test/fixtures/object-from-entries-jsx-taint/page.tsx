import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const stored = [["item", <span>{value}</span>]];
  const method = "fromEntries";
  const custom = { fromEntries: () => ({}) };
  return <>
    <Client
      literal={Object.fromEntries([["item", <span>{value}</span>]])}
      bracket={Object["fromEntries"]([["item", <span>{value}</span>]])}
      parenthesized={((Object).fromEntries)(([(["item", <span>{value}</span>])]))}
      nested={Object.fromEntries([["item", { child: [<span>{value}</span>] }]])}
      nestedCall={Object.fromEntries([["item", Object.values({ child: <span>{value}</span> })]])}
      attribute={Object.fromEntries([["item", <span title={value} />]])}
      multiple={Object.fromEntries([["a", <span>{value}</span>], ["b", <i>{value}</i>]])}
      ignoredArgument={Object.fromEntries([["item", <span>{value}</span>]], "ignored")}
      publicValue={Object.fromEntries([["item", <span>public</span>]])}
      jsxKey={Object.fromEntries([[<span>{value}</span>, "public"]])}
      extraTupleElement={Object.fromEntries([["item", "public", <span>{value}</span>]])}
      extraArgument={Object.fromEntries([["item", "public"]], <span>{value}</span>)}
      callback={Object.fromEntries([["item", () => <span>{value}</span>]])}
      stored={Object.fromEntries(stored)}
      dynamic={Object[method]([["item", <span>{value}</span>]])}
      custom={custom.fromEntries([["item", <span>{value}</span>]])}
      spreadCall={Object.fromEntries(...[[["item", <span>{value}</span>]]])}
      spreadList={Object.fromEntries([...[[ "item", <span>{value}</span> ]]])}
      spreadTuple={Object.fromEntries([["item", ...[<span>{value}</span>]]])}
      spreadKey={Object.fromEntries([[...["item"], <span>{value}</span>]])}
      holeKey={Object.fromEntries([[, <span>{value}</span>]])}
      holeValue={Object.fromEntries([["item", , <span>{value}</span>]])}
      objectInput={Object.fromEntries({ item: <span>{value}</span> })}
      missing={Object.fromEntries([])}
      missingValue={Object.fromEntries([["item"]])}
    />
    <Client {...Object.fromEntries([["item", <span>{value}</span>]])} />
    <Client>{Object.fromEntries([["item", <span>{value}</span>]])}</Client>
    <div>{Object.fromEntries([["item", <span>{value}</span>]])}</div>
  </>;
}
